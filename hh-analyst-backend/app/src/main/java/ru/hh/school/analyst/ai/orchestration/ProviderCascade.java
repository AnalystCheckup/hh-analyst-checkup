package ru.hh.school.analyst.ai.orchestration;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;
import ru.hh.school.analyst.ai.gate.GateOutcome;
import ru.hh.school.analyst.ai.gate.ResponseGate;
import ru.hh.school.analyst.ai.gate.SemanticValidator;
import ru.hh.school.analyst.ai.provider.ChatProvider;
import ru.hh.school.analyst.ai.provider.ChatProviderRegistry;
import ru.hh.school.analyst.ai.provider.ChatRequest;
import ru.hh.school.analyst.ai.provider.ChatResult;
import ru.hh.school.analyst.ai.provider.ProviderError;
import ru.hh.school.analyst.config.properties.AiCascadeProperties;

import java.time.Duration;
import java.util.List;
import java.util.Optional;

/**
 * Обходит провайдеров по порядку, пока кто-нибудь не выдаст результат, проходящий гейт.
 *
 * <p>Признаком успеха считается вердикт гейта, а не код ответа. Провайдер вполне может вернуть
 * 200 и при этом прислать текст вместо JSON или разбор с выдуманными цитатами — по HTTP такое
 * неотличимо от нормального ответа.
 *
 * <p>Реакция на сбой зависит от его причины. Разрыв связи стоит переждать, неразборчивый ответ —
 * попросить ещё раз у того же провайдера, исчерпанную суточную квоту — запомнить и больше сегодня
 * сюда не ходить. Свести всё к одному «попробовать ещё раз» значит либо сжигать остаток квоты
 * впустую, либо сдаваться там, где помогла бы секундная пауза.
 *
 * <p>Класс намеренно ничего не знает о проверке заданий: получает готовый запрос, тип ответа и
 * набор проверок. Новый сценарий использования моделей переиспользует его без единой правки.
 */
@Component
public class ProviderCascade {

  public static final String PROVIDERS_EXHAUSTED = "PROVIDERS_EXHAUSTED";
  public static final String NO_PROVIDERS_CONFIGURED = "NO_PROVIDERS_CONFIGURED";

  private static final Logger logger = LoggerFactory.getLogger(ProviderCascade.class);

  /** Что делать после неудачной попытки: спросить того же ещё раз или уйти к следующему. */
  private enum Decision {
    RETRY,
    NEXT_PROVIDER
  }

  private final ChatProviderRegistry providers;
  private final ResponseGate gate;
  private final ProviderCooldowns cooldowns;
  private final AiCascadeProperties properties;

  public ProviderCascade(
      ChatProviderRegistry providers,
      ResponseGate gate,
      ProviderCooldowns cooldowns,
      AiCascadeProperties properties
  ) {
    this.providers = providers;
    this.gate = gate;
    this.cooldowns = cooldowns;
    this.properties = properties;
  }

  public <T> CascadeResult<T> execute(ChatRequest request, Class<T> type, List<SemanticValidator<T>> validators) {
    List<ChatProvider> cascade = providers.ordered();
    if (cascade.isEmpty()) {
      logger.atWarn().log("ai.cascade.no_providers");
      return new CascadeResult.Failed<>(NO_PROVIDERS_CONFIGURED, "No chat providers are configured");
    }

    for (ChatProvider provider : cascade) {
      if (!cooldowns.available(provider.name())) {
        logger.atInfo()
            .addKeyValue("provider", provider.name())
            .log("ai.cascade.provider.skipped");
        continue;
      }

      Optional<CascadeResult<T>> completed = tryProvider(provider, request, type, validators);
      if (completed.isPresent()) {
        return completed.get();
      }
    }

    logger.atWarn()
        .addKeyValue("providers", cascade.size())
        .log("ai.cascade.exhausted");

    return new CascadeResult.Failed<>(PROVIDERS_EXHAUSTED, "All providers failed or are unavailable");
  }

  private <T> Optional<CascadeResult<T>> tryProvider(
      ChatProvider provider,
      ChatRequest request,
      Class<T> type,
      List<SemanticValidator<T>> validators
  ) {
    for (int attempt = 1; attempt <= properties.maxAttemptsPerProvider(); attempt++) {
      long startedAt = System.nanoTime();
      ChatResult result = complete(provider, request);
      long latencyMs = (System.nanoTime() - startedAt) / 1_000_000;

      Decision decision;
      switch (result) {
        case ChatResult.Success success -> {
          GateOutcome<T> outcome = gate.validate(success.rawContent(), type, validators);

          if (outcome instanceof GateOutcome.Accepted<T> accepted) {
            logger.atInfo()
                .addKeyValue("provider", provider.name())
                .addKeyValue("attempt", attempt)
                .addKeyValue("latencyMs", latencyMs)
                .addKeyValue("inputTokens", success.usage().inputTokens())
                .addKeyValue("outputTokens", success.usage().outputTokens())
                .addKeyValue("truncated", success.truncatedLabels().size())
                .log("ai.cascade.completed");

            return Optional.of(new CascadeResult.Completed<>(accepted.value(), new ExecutionMetadata(
                provider.name(), provider.modelId(), attempt, success.usage(), success.truncatedLabels(), latencyMs)));
          }

          decision = onRejected(provider, attempt, (GateOutcome.Rejected<T>) outcome);
        }
        case ChatResult.Failure failure -> decision = onFailure(provider, attempt, failure.error());
      }

      if (decision == Decision.NEXT_PROVIDER) {
        return Optional.empty();
      }
    }

    return Optional.empty();
  }

  /**
   * По контракту провайдер сообщает о сбоях через {@link ChatResult.Failure}, но реализация
   * работает с сетью и сторонними библиотеками, а необъявленное исключение оттуда обрушило бы
   * весь каскад вместе с работоспособными провайдерами. Трактуем как временный сбой: если дело
   * в самом провайдере, следующая попытка это покажет.
   */
  private ChatResult complete(ChatProvider provider, ChatRequest request) {
    try {
      return provider.complete(request);
    } catch (RuntimeException e) {
      logger.atWarn()
          .addKeyValue("provider", provider.name())
          .addKeyValue("exception", e.getClass().getSimpleName())
          .setCause(e)
          .log("ai.cascade.provider.threw");

      return new ChatResult.Failure(ProviderError.of(ProviderError.Kind.TRANSIENT, e.toString()));
    }
  }

  /**
   * Неразборчивый ответ имеет смысл переспросить: модели недетерминированы, и вторая попытка
   * нередко даёт валидный JSON. А вот отказ по существу — выдуманные цитаты, балл вне шкалы —
   * это свойство самой модели, повтор даст то же самое, и переходить надо сразу.
   */
  private <T> Decision onRejected(ChatProvider provider, int attempt, GateOutcome.Rejected<T> rejected) {
    boolean retryable = ResponseGate.MALFORMED_JSON.equals(rejected.code());

    logger.atInfo()
        .addKeyValue("provider", provider.name())
        .addKeyValue("attempt", attempt)
        .addKeyValue("code", rejected.code())
        .addKeyValue("detail", rejected.detail())
        .addKeyValue("retryable", retryable)
        .log("ai.cascade.gate.rejected");

    return retryable ? Decision.RETRY : Decision.NEXT_PROVIDER;
  }

  private Decision onFailure(ChatProvider provider, int attempt, ProviderError error) {
    logger.atInfo()
        .addKeyValue("provider", provider.name())
        .addKeyValue("attempt", attempt)
        .addKeyValue("kind", error.kind())
        .addKeyValue("message", error.message())
        .log("ai.cascade.provider.failed");

    return switch (error.kind()) {
      case RATE_LIMITED -> onRateLimited(provider, error);
      case TRANSIENT -> {
        pause(properties.transientBackoff().multipliedBy(attempt));
        yield Decision.RETRY;
      }
      case AUTH_ERROR -> {
        // Не штатная ситуация: ключ отозван или испорчен, и это не рассосётся само.
        logger.atWarn()
            .addKeyValue("provider", provider.name())
            .log("ai.cascade.provider.auth_error");
        yield Decision.NEXT_PROVIDER;
      }
      case INPUT_TOO_LARGE, MALFORMED, MODEL_UNAVAILABLE -> Decision.NEXT_PROVIDER;
    };
  }

  private Decision onRateLimited(ChatProvider provider, ProviderError error) {
    if (error.exhaustedForDay()) {
      cooldowns.suspendUntilQuotaReset(provider.name());
      return Decision.NEXT_PROVIDER;
    }

    Duration retryAfter = error.retryAfter();
    if (retryAfter != null && retryAfter.compareTo(properties.maxWaitOnRateLimit()) <= 0) {
      pause(retryAfter);
      return Decision.RETRY;
    }

    cooldowns.suspendFor(provider.name(),
        retryAfter == null ? properties.defaultRateLimitCooldown() : retryAfter);
    return Decision.NEXT_PROVIDER;
  }

  private void pause(Duration duration) {
    try {
      Thread.sleep(duration);
    } catch (InterruptedException e) {
      Thread.currentThread().interrupt();
    }
  }
}
