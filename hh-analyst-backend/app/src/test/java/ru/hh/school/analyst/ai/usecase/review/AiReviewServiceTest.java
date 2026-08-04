package ru.hh.school.analyst.ai.usecase.review;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import ru.hh.school.analyst.ai.orchestration.CascadeResult;
import ru.hh.school.analyst.ai.orchestration.ExecutionMetadata;
import ru.hh.school.analyst.ai.orchestration.ProviderCascade;
import ru.hh.school.analyst.ai.gate.TextNormalizer;
import ru.hh.school.analyst.ai.provider.ChatUsage;
import ru.hh.school.analyst.ai.usecase.review.dto.AiReviewOutcome;
import ru.hh.school.analyst.ai.usecase.review.dto.AiReviewVerdict;
import ru.hh.school.analyst.ai.usecase.review.dto.BlockKind;
import ru.hh.school.analyst.ai.usecase.review.dto.ReviewInput;
import ru.hh.school.analyst.ai.usecase.review.dto.ReviewRejection;
import ru.hh.school.analyst.ai.usecase.review.validation.ReviewValidatorFactory;
import ru.hh.school.analyst.config.properties.AiReviewProperties;
import org.springframework.core.io.ClassPathResource;

import java.time.Instant;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyList;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class AiReviewServiceTest {

  private static final String RUBRIC = """
      ## Критерии
      1. Корректность запроса — 4 балла
      2. Обоснование выборки — 3 балла
      3. Выводы по результатам — 3 балла
      """;

  private static final AiReviewProperties PROPERTIES =
      new AiReviewProperties(4000, 0.34, 12, 0.67, 0.33);

  private final ProviderCascade cascade = mock(ProviderCascade.class);

  private final ReviewPromptFactory promptFactory = new ReviewPromptFactory(
      new ClassPathResource("ai/review-system-prompt.md"),
      new ClassPathResource("ai/review-response-schema.json"));

  private final AiReviewService service = new AiReviewService(
      new InputGate(new TextNormalizer(), PROPERTIES),
      promptFactory,
      new ReviewValidatorFactory(PROPERTIES),
      cascade);

  @Test
  @DisplayName("Успешный вердикт возвращается вместе с версией промпта и метаданными")
  void returnsVerdictWithProvenance() {
    when(cascade.execute(any(), any(), anyList())).thenReturn(new CascadeResult.Completed<>(
        verdict(),
        new ExecutionMetadata("groq", "openai/gpt-oss-120b", 1, new ChatUsage(3000, 800), List.of(), 900)));

    AiReviewOutcome outcome = service.review(input(RUBRIC, longAnswer()));

    assertThat(outcome).isInstanceOf(AiReviewOutcome.Completed.class);
    AiReviewOutcome.Completed completed = (AiReviewOutcome.Completed) outcome;
    assertThat(completed.metadata().provider()).isEqualTo("groq");
    assertThat(completed.promptVersion()).isEqualTo(promptFactory.promptVersion());
    assertThat(completed.verdict().verdict()).isEqualTo(AiReviewVerdict.Verdict.OK);
  }

  @Test
  @DisplayName("Отказ входного гейта не доходит до провайдеров: квота не тратится впустую")
  void doesNotCallProvidersWhenInputIsRejected() {
    AiReviewOutcome outcome = service.review(input("   ", longAnswer()));

    assertThat(((AiReviewOutcome.Rejected) outcome).reason()).isEqualTo(ReviewRejection.NO_RUBRIC);
    verify(cascade, never()).execute(any(), any(), anyList());
  }

  @Test
  @DisplayName("Ответ из двух букв тоже доходит до модели: вердикт нужен всегда")
  void reviewsEvenVeryShortAnswer() {
    when(cascade.execute(any(), any(), anyList())).thenReturn(new CascadeResult.Completed<>(
        verdict(),
        new ExecutionMetadata("groq", "openai/gpt-oss-120b", 1, new ChatUsage(100, 50), List.of(), 300)));

    AiReviewOutcome outcome = service.review(input(RUBRIC, "не"));

    assertThat(outcome).isInstanceOf(AiReviewOutcome.Completed.class);
  }

  @Test
  @DisplayName("Отсутствие схемы оценивания — неповторяемый отказ, ревьюверу незачем ждать")
  void reportsMissingRubricAsFinal() {
    AiReviewOutcome outcome = service.review(input("", longAnswer()));

    ReviewRejection reason = ((AiReviewOutcome.Rejected) outcome).reason();
    assertThat(reason).isEqualTo(ReviewRejection.NO_RUBRIC);
    assertThat(reason.retryable()).isFalse();
  }

  @Test
  @DisplayName("Исчерпанный каскад — повторяемый отказ, повторить имеет смысл")
  void reportsExhaustedCascadeAsRetryable() {
    when(cascade.execute(any(), any(), anyList()))
        .thenReturn(new CascadeResult.Failed<>(ProviderCascade.PROVIDERS_EXHAUSTED, "all failed"));

    AiReviewOutcome outcome = service.review(input(RUBRIC, longAnswer()));

    ReviewRejection reason = ((AiReviewOutcome.Rejected) outcome).reason();
    assertThat(reason).isEqualTo(ReviewRejection.PROVIDERS_EXHAUSTED);
    assertThat(reason.retryable()).isTrue();
  }

  private AiReviewVerdict verdict() {
    return new AiReviewVerdict(
        AiReviewVerdict.Verdict.OK,
        AiReviewVerdict.Confidence.MEDIUM,
        6,
        List.of(new AiReviewVerdict.Criterion(
            "Корректность запроса", AiReviewVerdict.Assessment.MET, "цитата", "комментарий")),
        "итог",
        List.of());
  }

  private ReviewInput input(String rubric, String answerText) {
    return new ReviewInput(
        new ReviewInput.Trace(1L, 2L, Instant.now()),
        new ReviewInput.TaskContext("Анализ воронки", "Условие задания", rubric, 10, false, List.of()),
        new ReviewInput.AnswerContext(List.of(
            new ReviewInput.AnswerBlock("solution.pdf", BlockKind.PROSE, answerText, true))));
  }

  private String longAnswer() {
    return "Конверсия в регистрацию упала с 12% до 7% после релиза новой формы. "
        + "Основная потеря приходится на шаг подтверждения телефона: до него доходит 80% "
        + "пользователей, а дальше проходит только половина. Предлагаю вернуть вход по почте.";
  }
}
