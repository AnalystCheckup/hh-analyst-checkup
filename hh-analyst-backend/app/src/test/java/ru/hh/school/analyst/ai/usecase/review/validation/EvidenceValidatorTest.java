package ru.hh.school.analyst.ai.usecase.review.validation;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import ru.hh.school.analyst.ai.usecase.review.dto.AiReviewVerdict;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThatCode;

/**
 * Замер цитат ничего не отклоняет — по решению команды вердикт выдаётся всегда. Проверяем, что он
 * действительно безобиден при любом входе: если бы он падал на выдуманных цитатах или пустом
 * ответе, это роняло бы проверку там, где она обязана дойти до конца.
 */
class EvidenceValidatorTest {

  private static final String ANSWER = """
      Конверсия в регистрацию упала с 12% до 7% после релиза формы.
      Основная потеря приходится на шаг подтверждения телефона.
      """;

  private final EvidenceValidator measure = new EvidenceValidator(0.34, 12);

  @Test
  @DisplayName("Подлинные цитаты не мешают выдать вердикт")
  void passesGroundedQuotes() {
    assertThatCode(() -> measure.measure(
        verdictWith("Основная потеря приходится на шаг подтверждения телефона"), ANSWER, 1L))
        .doesNotThrowAnyException();
  }

  @Test
  @DisplayName("Выдуманные цитаты больше не отклоняют вердикт")
  void doesNotRejectFabricatedQuotes() {
    assertThatCode(() -> measure.measure(
        verdictWith("Кандидат построил когортный анализ по неделям"), ANSWER, 1L))
        .doesNotThrowAnyException();
  }

  @Test
  @DisplayName("Пустые цитаты и пустой ответ не ломают замер")
  void survivesEmptyInput() {
    assertThatCode(() -> measure.measure(verdictWith(""), "", 1L)).doesNotThrowAnyException();
    assertThatCode(() -> measure.measure(verdictWith("текст"), null, 1L)).doesNotThrowAnyException();
  }

  private AiReviewVerdict verdictWith(String... quotes) {
    List<AiReviewVerdict.Criterion> criteria = List.of(quotes).stream()
        .map(quote -> new AiReviewVerdict.Criterion(
            "Критерий", AiReviewVerdict.Assessment.MET, quote, "комментарий"))
        .toList();

    return new AiReviewVerdict(
        AiReviewVerdict.Verdict.OK, AiReviewVerdict.Confidence.MEDIUM, 5, criteria, "итог", List.of());
  }
}
