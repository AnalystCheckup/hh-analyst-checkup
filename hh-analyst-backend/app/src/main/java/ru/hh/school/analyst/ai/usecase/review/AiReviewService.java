package ru.hh.school.analyst.ai.usecase.review;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import ru.hh.school.analyst.ai.gate.GateOutcome;
import ru.hh.school.analyst.ai.orchestration.CascadeResult;
import ru.hh.school.analyst.ai.orchestration.ProviderCascade;
import ru.hh.school.analyst.ai.provider.ChatRequest;
import ru.hh.school.analyst.ai.usecase.review.dto.AiReviewOutcome;
import ru.hh.school.analyst.ai.usecase.review.dto.AiReviewVerdict;
import ru.hh.school.analyst.ai.usecase.review.dto.NormalizedReviewInput;
import ru.hh.school.analyst.ai.usecase.review.dto.ReviewInput;
import ru.hh.school.analyst.ai.usecase.review.dto.ReviewRejection;
import ru.hh.school.analyst.ai.usecase.review.validation.ReviewValidatorFactory;

/**
 * Сценарий предварительной проверки ответа: от данных задания до готового вердикта.
 *
 * <p>Собирает уже написанные части и ничего не решает сам. Проверка состава — во входном гейте,
 * сборка запроса — в фабрике промпта, перебор провайдеров — в каскаде, достоверность ответа — в
 * валидаторах. Здесь только порядок и перевод внутренних кодов в причины, понятные проверяющему.
 *
 * <p>Результат не сохраняется: этим занимается вызывающая сторона. Разделение существенно, потому
 * что оценка закрепляется за ответом навсегда — записывать нужно строго после успеха, и решение
 * об этом принимает тот, кто владеет транзакцией.
 */
@Service
public class AiReviewService {

  private static final Logger logger = LoggerFactory.getLogger(AiReviewService.class);

  private final InputGate inputGate;
  private final ReviewPromptFactory promptFactory;
  private final ReviewValidatorFactory validatorFactory;
  private final ProviderCascade cascade;

  public AiReviewService(
      InputGate inputGate,
      ReviewPromptFactory promptFactory,
      ReviewValidatorFactory validatorFactory,
      ProviderCascade cascade
  ) {
    this.inputGate = inputGate;
    this.promptFactory = promptFactory;
    this.validatorFactory = validatorFactory;
    this.cascade = cascade;
  }

  public AiReviewOutcome review(ReviewInput input) {
    Long answerId = input.trace().answerId();

    GateOutcome<NormalizedReviewInput> gateOutcome = inputGate.accept(input);
    if (gateOutcome instanceof GateOutcome.Rejected<NormalizedReviewInput> rejected) {
      return rejectedWith(answerId, rejected.code());
    }

    NormalizedReviewInput normalized = ((GateOutcome.Accepted<NormalizedReviewInput>) gateOutcome).value();
    ChatRequest request = promptFactory.buildRequest(normalized);

    CascadeResult<AiReviewVerdict> result = cascade.execute(
        request, AiReviewVerdict.class, validatorFactory.forInput(normalized));

    if (result instanceof CascadeResult.Completed<AiReviewVerdict> completed) {
      logger.atInfo()
          .addKeyValue("answerId", answerId)
          .addKeyValue("verdict", completed.value().verdict())
          .addKeyValue("suggestedScore", completed.value().suggestedScore())
          .addKeyValue("maxScore", normalized.maxScore())
          .addKeyValue("confidence", completed.value().confidence())
          .addKeyValue("flags", completed.value().flags())
          .addKeyValue("provider", completed.metadata().provider())
          .log("ai.review.completed");

      // Соответствие цитат тексту вердикт не отклоняет, но замер пишется: только по нему
      // можно будет узнать, сочиняют ли модели, когда накопится статистика.
      validatorFactory.evidenceMeasure()
          .measure(completed.value(), normalized.normalizedAnswerText(), answerId);

      return new AiReviewOutcome.Completed(
          completed.value(), completed.metadata(), promptFactory.promptVersion(), normalized.maxScore());
    }

    return rejectedWith(answerId, ((CascadeResult.Failed<AiReviewVerdict>) result).code());
  }

  private AiReviewOutcome rejectedWith(Long answerId, String code) {
    ReviewRejection rejection = ReviewRejection.from(code);

    logger.atInfo()
        .addKeyValue("answerId", answerId)
        .addKeyValue("code", code)
        .addKeyValue("retryable", rejection.retryable())
        .log("ai.review.rejected");

    return new AiReviewOutcome.Rejected(rejection);
  }
}
