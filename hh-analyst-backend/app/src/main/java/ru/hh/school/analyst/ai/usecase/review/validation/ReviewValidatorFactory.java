package ru.hh.school.analyst.ai.usecase.review.validation;

import org.springframework.stereotype.Component;
import ru.hh.school.analyst.ai.gate.SemanticValidator;
import ru.hh.school.analyst.ai.usecase.review.dto.AiReviewVerdict;
import ru.hh.school.analyst.ai.usecase.review.dto.NormalizedReviewInput;
import ru.hh.school.analyst.config.properties.AiReviewProperties;

import java.util.List;

/**
 * Собирает набор проверок для конкретного ответа.
 *
 * <p>Валидаторы нельзя сделать обычными бинами: они несут состояние одной проверки — текст
 * ответа, с которым сверяются цитаты, и максимальный балл задания. Фабрика позволяет держать
 * пороги в одном месте и не протаскивать конфигурацию через весь сценарий.
 */
@Component
public class ReviewValidatorFactory {

  private final AiReviewProperties properties;

  public ReviewValidatorFactory(AiReviewProperties properties) {
    this.properties = properties;
  }

  public List<SemanticValidator<AiReviewVerdict>> forInput(NormalizedReviewInput input) {
    return List.of(
        new EvidenceValidator(
            input.normalizedAnswerText(),
            properties.minGroundedRatio(),
            properties.minQuoteLength()),
        new ScoreRangeValidator(
            input.maxScore(),
            properties.weakScoreCeiling(),
            properties.strongScoreFloor())
    );
  }
}
