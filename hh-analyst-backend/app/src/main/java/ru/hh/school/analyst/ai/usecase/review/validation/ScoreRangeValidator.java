package ru.hh.school.analyst.ai.usecase.review.validation;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import ru.hh.school.analyst.ai.gate.SemanticValidator;
import ru.hh.school.analyst.ai.usecase.review.dto.AiReviewVerdict;

import java.util.Optional;

/**
 * Проверяет предложенный моделью балл: попадание в шкалу задания и согласованность с градацией.
 *
 * <p>Балл — самая ненадёжная часть вердикта, поэтому проверок две. Первая ловит выход за границы:
 * модель регулярно отвечает по привычной ей десятибалльной шкале, не заметив, что в задании
 * максимум другой. Вторая ловит внутреннее противоречие — «слабо» с почти максимальным баллом
 * означает, что модель не удержала шкалу, и остальным её выводам верить незачем.
 *
 * <p>Согласованность проверяется грубо, по краям диапазона. Требовать точного соответствия
 * нельзя: пограничные случаи между «нормально» и «сильно» законны, и жёсткая проверка гоняла бы
 * каскад вхолостую на корректных ответах. Фактическое соотношение балла и градации пишется в
 * лог — по нему потом станет видно, как модель реально раскладывает оценки.
 */
public class ScoreRangeValidator implements SemanticValidator<AiReviewVerdict> {

  private static final Logger logger = LoggerFactory.getLogger(ScoreRangeValidator.class);

  private final int maxScore;
  private final double weakScoreCeiling;
  private final double strongScoreFloor;

  public ScoreRangeValidator(int maxScore, double weakScoreCeiling, double strongScoreFloor) {
    if (maxScore <= 0) {
      throw new IllegalArgumentException("Max score must be positive");
    }
    this.maxScore = maxScore;
    this.weakScoreCeiling = weakScoreCeiling;
    this.strongScoreFloor = strongScoreFloor;
  }

  @Override
  public Optional<String> check(AiReviewVerdict verdict) {
    Integer score = verdict.suggestedScore();
    if (score == null) {
      logger.atInfo().log("ai.review.score.missing");
      return Optional.of("Suggested score is missing");
    }

    if (score < 0 || score > maxScore) {
      logger.atInfo()
          .addKeyValue("score", score)
          .addKeyValue("maxScore", maxScore)
          .log("ai.review.score.out_of_range");
      return Optional.of("Suggested score %d is outside the 0..%d range".formatted(score, maxScore));
    }

    double share = (double) score / maxScore;
    logger.atInfo()
        .addKeyValue("verdict", verdict.verdict())
        .addKeyValue("score", score)
        .addKeyValue("maxScore", maxScore)
        .addKeyValue("share", share)
        .log("ai.review.score.measured");

    if (verdict.verdict() == AiReviewVerdict.Verdict.WEAK && share > weakScoreCeiling) {
      return Optional.of("Verdict WEAK contradicts score %d of %d".formatted(score, maxScore));
    }
    if (verdict.verdict() == AiReviewVerdict.Verdict.STRONG && share < strongScoreFloor) {
      return Optional.of("Verdict STRONG contradicts score %d of %d".formatted(score, maxScore));
    }

    return Optional.empty();
  }
}
