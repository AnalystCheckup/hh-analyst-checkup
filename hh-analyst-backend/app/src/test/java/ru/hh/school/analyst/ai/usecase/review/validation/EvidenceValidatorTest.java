package ru.hh.school.analyst.ai.usecase.review.validation;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import ru.hh.school.analyst.ai.usecase.review.dto.AiReviewVerdict;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

class EvidenceValidatorTest {

  private static final String ANSWER = """
      Конверсия в регистрацию упала с 12% до 7% после релиза формы.
      Основная потеря приходится на шаг подтверждения телефона.
      Предлагаю вернуть возможность входа по электронной почте.
      """;

  private final EvidenceValidator validator = new EvidenceValidator(ANSWER, 0.34, 12);

  @Test
  @DisplayName("Вердикт с подлинными цитатами проходит")
  void acceptsGroundedQuotes() {
    AiReviewVerdict verdict = verdictWith(
        "Основная потеря приходится на шаг подтверждения телефона",
        "Предлагаю вернуть возможность входа по электронной почте"
    );

    assertThat(validator.check(verdict)).isEmpty();
  }

  @Test
  @DisplayName("Выдуманные цитаты отклоняются: модель судила не по тексту ответа")
  void rejectsFabricatedQuotes() {
    AiReviewVerdict verdict = verdictWith(
        "Кандидат построил когортный анализ по неделям",
        "Расчёт статистической значимости приведён в приложении"
    );

    assertThat(validator.check(verdict)).isPresent();
  }

  @Test
  @DisplayName("Вердикт без пригодных для проверки цитат не принимается")
  void rejectsVerdictWithoutQuotes() {
    AiReviewVerdict verdict = verdictWith("", "коротко");

    assertThat(validator.check(verdict)).isPresent();
  }

  private AiReviewVerdict verdictWith(String... quotes) {
    List<AiReviewVerdict.Criterion> criteria = List.of(quotes).stream()
        .map(quote -> new AiReviewVerdict.Criterion(
            "Критерий",
            AiReviewVerdict.Assessment.MET,
            quote,
            "комментарий"))
        .toList();

    return new AiReviewVerdict(
        AiReviewVerdict.Verdict.OK,
        AiReviewVerdict.Confidence.MEDIUM,
        5,
        criteria,
        "итог",
        List.of()
    );
  }
}
