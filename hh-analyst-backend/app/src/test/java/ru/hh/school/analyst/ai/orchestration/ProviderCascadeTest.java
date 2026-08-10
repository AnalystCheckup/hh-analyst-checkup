package ru.hh.school.analyst.ai.orchestration;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import ru.hh.school.analyst.ai.gate.ResponseGate;
import ru.hh.school.analyst.ai.gate.SemanticValidator;
import ru.hh.school.analyst.ai.provider.ChatProvider;
import ru.hh.school.analyst.ai.provider.ChatProviderRegistry;
import ru.hh.school.analyst.ai.provider.ChatRequest;
import ru.hh.school.analyst.ai.provider.ChatResult;
import ru.hh.school.analyst.ai.provider.ChatUsage;
import ru.hh.school.analyst.ai.provider.ContentBlock;
import ru.hh.school.analyst.ai.provider.ProviderError;
import ru.hh.school.analyst.ai.provider.ProviderLimits;
import ru.hh.school.analyst.config.properties.AiCascadeProperties;
import tools.jackson.databind.json.JsonMapper;

import java.time.Duration;
import java.util.ArrayDeque;
import java.util.Deque;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;

class ProviderCascadeTest {

  private record Payload(String value) {
  }

  private static final String VALID_JSON = "{\"value\":\"ok\"}";

  private static final AiCascadeProperties PROPERTIES = new AiCascadeProperties(
      2,
      Duration.ofMillis(1),
      Duration.ofMillis(50),
      Duration.ofMinutes(1));

  private final ResponseGate gate = new ResponseGate(JsonMapper.builder().build());
  private final ProviderCooldowns cooldowns = new ProviderCooldowns();

  @Test
  @DisplayName("Первый ответивший провайдер завершает каскад")
  void completesOnFirstSuccess() {
    StubProvider fast = new StubProvider("fast", success(VALID_JSON));
    StubProvider unused = new StubProvider("unused", success(VALID_JSON));

    CascadeResult<Payload> result = cascade(fast, unused).execute(request(), Payload.class, List.of());

    assertThat(result).isInstanceOf(CascadeResult.Completed.class);
    CascadeResult.Completed<Payload> completed = (CascadeResult.Completed<Payload>) result;
    assertThat(completed.value().value()).isEqualTo("ok");
    assertThat(completed.metadata().provider()).isEqualTo("fast");
    assertThat(completed.metadata().attempts()).isEqualTo(1);
    assertThat(unused.calls()).isZero();
  }

  @Test
  @DisplayName("Исчерпанная суточная квота уводит к следующему и отставляет провайдера")
  void movesOnWhenDailyQuotaExhausted() {
    StubProvider exhausted = new StubProvider("exhausted",
        failure(ProviderError.rateLimited(ProviderError.RateLimitScope.DAY, null, "daily limit")));
    StubProvider backup = new StubProvider("backup", success(VALID_JSON));

    CascadeResult<Payload> result = cascade(exhausted, backup).execute(request(), Payload.class, List.of());

    assertThat(result).isInstanceOf(CascadeResult.Completed.class);
    assertThat(exhausted.calls()).isEqualTo(1);
    assertThat(cooldowns.available("exhausted")).isFalse();
    assertThat(cooldowns.available("backup")).isTrue();
  }

  @Test
  @DisplayName("Неразборчивый ответ переспрашивают у того же провайдера")
  void retriesSameProviderOnMalformedResponse() {
    StubProvider flaky = new StubProvider("flaky", success("не json"), success(VALID_JSON));

    CascadeResult<Payload> result = cascade(flaky).execute(request(), Payload.class, List.of());

    assertThat(result).isInstanceOf(CascadeResult.Completed.class);
    assertThat(flaky.calls()).isEqualTo(2);
    assertThat(((CascadeResult.Completed<Payload>) result).metadata().attempts()).isEqualTo(2);
  }

  @Test
  @DisplayName("Отказ по существу переспрашивать бесполезно — сразу следующий провайдер")
  void skipsRetryOnSemanticRejection() {
    StubProvider strict = new StubProvider("strict", success(VALID_JSON), success(VALID_JSON));
    StubProvider backup = new StubProvider("backup", success(VALID_JSON));
    SemanticValidator<Payload> alwaysRejects = value -> Optional.of("fabricated quotes");

    CascadeResult<Payload> result = cascade(strict, backup)
        .execute(request(), Payload.class, List.of(alwaysRejects));

    assertThat(result).isInstanceOf(CascadeResult.Failed.class);
    assertThat(strict.calls()).isEqualTo(1);
    assertThat(backup.calls()).isEqualTo(1);
  }

  @Test
  @DisplayName("Обрыв связи пережидают и повторяют")
  void retriesAfterTransientFailure() {
    StubProvider flaky = new StubProvider("flaky",
        failure(ProviderError.of(ProviderError.Kind.TRANSIENT, "connection reset")),
        success(VALID_JSON));

    CascadeResult<Payload> result = cascade(flaky).execute(request(), Payload.class, List.of());

    assertThat(result).isInstanceOf(CascadeResult.Completed.class);
    assertThat(flaky.calls()).isEqualTo(2);
  }

  @Test
  @DisplayName("Когда провайдеры кончились, частичный результат не возвращается")
  void failsWhenAllProvidersFail() {
    StubProvider first = new StubProvider("first",
        failure(ProviderError.of(ProviderError.Kind.MODEL_UNAVAILABLE, "gone")));
    StubProvider second = new StubProvider("second",
        failure(ProviderError.of(ProviderError.Kind.AUTH_ERROR, "bad key")));

    CascadeResult<Payload> result = cascade(first, second).execute(request(), Payload.class, List.of());

    assertThat(result).isInstanceOf(CascadeResult.Failed.class);
    assertThat(((CascadeResult.Failed<Payload>) result).code()).isEqualTo(ProviderCascade.PROVIDERS_EXHAUSTED);
  }

  @Test
  @DisplayName("Пустой каскад отличается от исчерпанного: это ошибка настройки")
  void reportsMissingConfiguration() {
    CascadeResult<Payload> result = cascade().execute(request(), Payload.class, List.of());

    assertThat(((CascadeResult.Failed<Payload>) result).code())
        .isEqualTo(ProviderCascade.NO_PROVIDERS_CONFIGURED);
  }

  private ProviderCascade cascade(ChatProvider... chain) {
    return new ProviderCascade(new ChatProviderRegistry(List.of(chain)), gate, cooldowns, PROPERTIES);
  }

  private ChatRequest request() {
    return new ChatRequest(
        "system",
        "task",
        List.of(new ContentBlock("answer.pdf", "текст", 0, 0)),
        "{}");
  }

  private static ChatResult success(String content) {
    return new ChatResult.Success(content, new ChatUsage(100, 50), List.of());
  }

  private static ChatResult failure(ProviderError error) {
    return new ChatResult.Failure(error);
  }

  /** Отдаёт заранее заданные результаты по одному на вызов и считает обращения. */
  private static final class StubProvider implements ChatProvider {

    private final String name;
    private final Deque<ChatResult> results;
    private int calls;

    private StubProvider(String name, ChatResult... results) {
      this.name = name;
      this.results = new ArrayDeque<>(List.of(results));
    }

    @Override
    public String name() {
      return name;
    }

    @Override
    public String modelId() {
      return name + "-model";
    }

    @Override
    public ProviderLimits limits() {
      return new ProviderLimits(8000, 1000);
    }

    @Override
    public ChatResult complete(ChatRequest request) {
      calls++;
      return results.isEmpty()
          ? failure(ProviderError.of(ProviderError.Kind.TRANSIENT, "no more stubbed results"))
          : results.poll();
    }

    private int calls() {
      return calls;
    }
  }
}
