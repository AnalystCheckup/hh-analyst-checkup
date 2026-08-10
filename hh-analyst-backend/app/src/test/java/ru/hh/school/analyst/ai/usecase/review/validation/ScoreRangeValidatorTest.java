package ru.hh.school.analyst.ai.usecase.review.validation;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import ru.hh.school.analyst.ai.usecase.review.dto.AiReviewVerdict;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

class ScoreRangeValidatorTest {

  private final ScoreRangeValidator validator = new ScoreRangeValidator(10, 0.67, 0.33);

  @Test
  @DisplayName("Балл в шкале задания и согласный с градацией проходит")
  void acceptsConsistentScore() {
    assertThat(validator.check(verdict(AiReviewVerdict.Verdict.OK, 6))).isEmpty();
  }

  @Test
  @DisplayName("Балл по чужой шкале отклоняется")
  void rejectsScoreAboveMax() {
    assertThat(validator.check(verdict(AiReviewVerdict.Verdict.STRONG, 95))).isPresent();
  }

  @Test
  @DisplayName("Отсутствующий балл отклоняется: поле обязательно по схеме")
  void rejectsMissingScore() {
    assertThat(validator.check(verdict(AiReviewVerdict.Verdict.OK, null))).isPresent();
  }

  @Test
  @DisplayName("Градация «слабо» с почти максимальным баллом — противоречие")
  void rejectsWeakVerdictWithHighScore() {
    assertThat(validator.check(verdict(AiReviewVerdict.Verdict.WEAK, 9))).isPresent();
  }

  @Test
  @DisplayName("Градация «сильно» с минимальным баллом — противоречие")
  void rejectsStrongVerdictWithLowScore() {
    assertThat(validator.check(verdict(AiReviewVerdict.Verdict.STRONG, 2))).isPresent();
  }

  @Test
  @DisplayName("Пограничные значения между градациями не считаются противоречием")
  void allowsBorderlineScores() {
    assertThat(validator.check(verdict(AiReviewVerdict.Verdict.WEAK, 4))).isEmpty();
    assertThat(validator.check(verdict(AiReviewVerdict.Verdict.STRONG, 7))).isEmpty();
  }

  private AiReviewVerdict verdict(AiReviewVerdict.Verdict grade, Integer score) {
    return new AiReviewVerdict(
        grade,
        AiReviewVerdict.Confidence.MEDIUM,
        score,
        List.of(new AiReviewVerdict.Criterion(
            "Критерий", AiReviewVerdict.Assessment.MET, "цитата из ответа", "комментарий")),
        "итог",
        List.of()
    );
  }
}
