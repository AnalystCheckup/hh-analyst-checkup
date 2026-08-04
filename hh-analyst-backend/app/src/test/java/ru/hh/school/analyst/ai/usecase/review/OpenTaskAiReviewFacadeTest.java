package ru.hh.school.analyst.ai.usecase.review;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import ru.hh.school.analyst.ai.orchestration.ExecutionMetadata;
import ru.hh.school.analyst.ai.provider.ChatUsage;
import ru.hh.school.analyst.ai.usecase.review.dto.AiReviewOutcome;
import ru.hh.school.analyst.ai.usecase.review.dto.AiReviewVerdict;
import ru.hh.school.analyst.ai.usecase.review.dto.BlockKind;
import ru.hh.school.analyst.ai.usecase.review.dto.ReviewInput;
import ru.hh.school.analyst.ai.usecase.review.dto.ReviewRejection;
import ru.hh.school.analyst.ai.usecase.review.persistence.AiReviewRecorder;
import ru.hh.school.analyst.ai.usecase.review.persistence.OpenTaskAiReview;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class OpenTaskAiReviewFacadeTest {

  private final ReviewInputLoader loader = mock(ReviewInputLoader.class);
  private final AiReviewMapper mapper = mock(AiReviewMapper.class);
  private final AnswerContentProvider contentProvider = mock(AnswerContentProvider.class);
  private final AiReviewService reviewService = mock(AiReviewService.class);
  private final AiReviewRecorder recorder = mock(AiReviewRecorder.class);

  private final OpenTaskAiReviewFacade facade =
      new OpenTaskAiReviewFacade(loader, mapper, contentProvider, reviewService, recorder);

  @Test
  @DisplayName("Уже проверенный ответ не отправляется в модель повторно")
  void returnsStoredVerdictWithoutCallingModel() {
    OpenTaskAiReview stored = mock(OpenTaskAiReview.class);
    when(recorder.findFor(1L)).thenReturn(Optional.of(stored));
    when(mapper.toOutcome(stored)).thenReturn(completed());

    AiReviewOutcome outcome = facade.reviewOrGetExisting(1L);

    assertThat(outcome).isInstanceOf(AiReviewOutcome.Completed.class);
    verify(reviewService, never()).review(any());
    verify(loader, never()).load(anyLong());
  }

  @Test
  @DisplayName("Несданный ответ отсеивается до обращения к модели")
  void rejectsDraftAnswer() {
    when(recorder.findFor(1L)).thenReturn(Optional.empty());
    when(loader.load(1L)).thenReturn(Optional.empty());

    AiReviewOutcome outcome = facade.reviewOrGetExisting(1L);

    assertThat(((AiReviewOutcome.Rejected) outcome).reason()).isEqualTo(ReviewRejection.ANSWER_NOT_SUBMITTED);
    verify(reviewService, never()).review(any());
  }

  @Test
  @DisplayName("Пока содержимое файлов недоступно, проверка честно отказывает")
  void rejectsWhenContentUnavailable() {
    when(recorder.findFor(1L)).thenReturn(Optional.empty());
    when(loader.load(1L)).thenReturn(Optional.of(input()));
    when(contentProvider.available()).thenReturn(false);

    AiReviewOutcome outcome = facade.reviewOrGetExisting(1L);

    assertThat(((AiReviewOutcome.Rejected) outcome).reason()).isEqualTo(ReviewRejection.CONTENT_UNAVAILABLE);
    verify(reviewService, never()).review(any());
  }

  @Test
  @DisplayName("Успешный вердикт сохраняется")
  void recordsSuccessfulVerdict() {
    when(recorder.findFor(1L)).thenReturn(Optional.empty());
    when(loader.load(1L)).thenReturn(Optional.of(input()));
    when(contentProvider.available()).thenReturn(true);
    when(reviewService.review(any())).thenReturn(completed());

    facade.reviewOrGetExisting(1L);

    verify(recorder).record(eq1L(), any(AiReviewOutcome.Completed.class));
  }

  @Test
  @DisplayName("Отказ не сохраняется: оценка закрепляется навсегда, мусор закреплять нельзя")
  void doesNotRecordRejection() {
    when(recorder.findFor(1L)).thenReturn(Optional.empty());
    when(loader.load(1L)).thenReturn(Optional.of(input()));
    when(contentProvider.available()).thenReturn(true);
    when(reviewService.review(any()))
        .thenReturn(new AiReviewOutcome.Rejected(ReviewRejection.PROVIDERS_EXHAUSTED));

    AiReviewOutcome outcome = facade.reviewOrGetExisting(1L);

    assertThat(outcome).isInstanceOf(AiReviewOutcome.Rejected.class);
    verify(recorder, never()).record(anyLong(), any());
  }

  private Long eq1L() {
    return org.mockito.ArgumentMatchers.eq(1L);
  }

  private AiReviewOutcome.Completed completed() {
    return new AiReviewOutcome.Completed(
        new AiReviewVerdict(
            AiReviewVerdict.Verdict.OK,
            AiReviewVerdict.Confidence.MEDIUM,
            7,
            List.of(new AiReviewVerdict.Criterion(
                "Критерий", AiReviewVerdict.Assessment.MET, "цитата", "комментарий")),
            "итог",
            List.of()),
        new ExecutionMetadata("groq/gpt-oss-120b", "openai/gpt-oss-120b", 1,
            new ChatUsage(1700, 400), List.of(), 900),
        "v1a2b3c4",
        10);
  }

  private ReviewInput input() {
    return new ReviewInput(
        new ReviewInput.Trace(1L, 2L, Instant.now()),
        new ReviewInput.TaskContext("Задание", "Условие", "Схема оценивания", 10, false, List.of()),
        new ReviewInput.AnswerContext(List.of(
            new ReviewInput.AnswerBlock("solution.pdf", BlockKind.PROSE, "текст ответа", true))));
  }
}
