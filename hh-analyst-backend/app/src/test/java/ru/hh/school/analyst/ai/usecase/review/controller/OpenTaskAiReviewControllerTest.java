package ru.hh.school.analyst.ai.usecase.review.controller;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import ru.hh.school.analyst.ai.orchestration.ExecutionMetadata;
import ru.hh.school.analyst.ai.provider.ChatUsage;
import ru.hh.school.analyst.ai.usecase.review.AiReviewNotPossibleException;
import ru.hh.school.analyst.ai.usecase.review.AiReviewUnavailableException;
import ru.hh.school.analyst.ai.usecase.review.OpenTaskAiReviewFacade;
import ru.hh.school.analyst.ai.usecase.review.dto.AiReviewOutcome;
import ru.hh.school.analyst.ai.usecase.review.dto.AiReviewResponse;
import ru.hh.school.analyst.ai.usecase.review.dto.AiReviewVerdict;
import ru.hh.school.analyst.ai.usecase.review.dto.ReviewRejection;

import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class OpenTaskAiReviewControllerTest {

  private final OpenTaskAiReviewFacade facade = mock(OpenTaskAiReviewFacade.class);
  private final OpenTaskAiReviewController controller = new OpenTaskAiReviewController(facade);

  @Test
  @DisplayName("Успешный вердикт приходит плоским, без служебных полей")
  void returnsFlatVerdict() {
    when(facade.review(1L)).thenReturn(completed());

    AiReviewResponse response = controller.review(1L);

    assertThat(response.verdict()).isEqualTo(AiReviewVerdict.Verdict.OK);
    assertThat(response.suggestedScore()).isEqualTo(7);
    assertThat(response.maxScore()).isEqualTo(10);
    assertThat(response.criteria()).hasSize(1);
    assertThat(response.criteria().getFirst().evidence()).isEqualTo("цитата из ответа");

    // Служебные поля наружу не выходят: клиенту они не нужны, а в базе и логах остаются.
    assertThat(AiReviewResponse.class.getRecordComponents())
        .extracting(java.lang.reflect.RecordComponent::getName)
        .doesNotContain("provider", "promptVersion", "status", "rejection");
  }

  @Test
  @DisplayName("Неповторяемый отказ уходит отдельным исключением: проверять надо вручную")
  void mapsFinalRejectionToNotPossible() {
    when(facade.review(1L))
        .thenReturn(new AiReviewOutcome.Rejected(ReviewRejection.NO_RUBRIC));

    assertThatThrownBy(() -> controller.review(1L))
        .isInstanceOf(AiReviewNotPossibleException.class)
        .hasMessage(ReviewRejection.NO_RUBRIC.message());
  }

  @Test
  @DisplayName("Временный отказ отличается от окончательного: повторить имеет смысл")
  void mapsRetryableRejectionToUnavailable() {
    when(facade.review(1L))
        .thenReturn(new AiReviewOutcome.Rejected(ReviewRejection.PROVIDERS_EXHAUSTED));

    assertThatThrownBy(() -> controller.review(1L))
        .isInstanceOf(AiReviewUnavailableException.class);
  }

  @Test
  @DisplayName("История отдаётся списком, свежие первыми")
  void returnsHistory() {
    when(facade.findHistory(1L)).thenReturn(java.util.List.of(completed(), completed()));

    assertThat(controller.history(1L)).hasSize(2);
  }

  @Test
  @DisplayName("Отсутствие сохранённой проверки — это 404, а не пустой вердикт")
  void reportsMissingStoredReview() {
    when(facade.findLatest(1L)).thenReturn(Optional.empty());

    assertThatThrownBy(() -> controller.get(1L)).isInstanceOf(AiReviewNotFoundException.class);
  }

  private AiReviewOutcome.Completed completed() {
    return new AiReviewOutcome.Completed(
        new AiReviewVerdict(
            AiReviewVerdict.Verdict.OK,
            AiReviewVerdict.Confidence.HIGH,
            7,
            List.of(new AiReviewVerdict.Criterion(
                "Критерий", AiReviewVerdict.Assessment.MET, "цитата из ответа", "комментарий")),
            "итог",
            List.of()),
        new ExecutionMetadata("groq/gpt-oss-120b", "openai/gpt-oss-120b", 1,
            new ChatUsage(1700, 400), List.of(), 900),
        "v1a2b3c4",
        10);
  }
}
