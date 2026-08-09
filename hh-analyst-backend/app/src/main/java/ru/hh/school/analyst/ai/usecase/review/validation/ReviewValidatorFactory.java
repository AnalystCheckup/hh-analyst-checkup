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
 * <p>Отклонять вердикт может только несогласованность балла со шкалой задания: по решению команды
 * оценка должна выдаваться всегда, каким бы ответ ни был. Соответствие цитат тексту не отклоняет
 * ничего — оно только измеряется, см. {@link EvidenceValidator}.
 */
@Component
public class ReviewValidatorFactory {

  private final AiReviewProperties properties;

  public ReviewValidatorFactory(AiReviewProperties properties) {
    this.properties = properties;
  }

  public List<SemanticValidator<AiReviewVerdict>> forInput(NormalizedReviewInput input) {
    return List.of(new ScoreRangeValidator(
        input.maxScore(),
        properties.weakScoreCeiling(),
        properties.strongScoreFloor()));
  }

  /** Замер соответствия цитат: ничего не отклоняет, только пишет наблюдение в лог. */
  public EvidenceValidator evidenceMeasure() {
    return new EvidenceValidator(properties.minGroundedRatio(), properties.minQuoteLength());
  }
}
