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
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.ArgumentMatchers.eq;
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
  private final ReviewInProgressRegistry inProgress = new ReviewInProgressRegistry();

  private final OpenTaskAiReviewFacade facade = new OpenTaskAiReviewFacade(
      loader, mapper, contentProvider, reviewService, recorder, inProgress);

  @Test
  @DisplayName("Проверка запускается заново, даже если вердикт уже есть: это перегенерация")
  void reviewsAgainWhenVerdictAlreadyExists() {
    when(loader.load(1L)).thenReturn(Optional.of(input()));
    when(contentProvider.available()).thenReturn(true);
    when(reviewService.review(any())).thenReturn(completed());

    facade.review(1L);

    verify(reviewService).review(any());
    verify(recorder).record(eq(1L), any(AiReviewOutcome.Completed.class));
  }

  @Test
  @DisplayName("Вторая проверка того же ответа не запускается, пока идёт первая")
  void rejectsConcurrentReview() {
    inProgress.tryAcquire(1L);

    assertThatThrownBy(() -> facade.review(1L))
        .isInstanceOf(AiReviewAlreadyRunningException.class);
    verify(reviewService, never()).review(any());
  }

  @Test
  @DisplayName("После завершения замок отпускается, следующая проверка проходит")
  void releasesLockAfterCompletion() {
    when(loader.load(1L)).thenReturn(Optional.of(input()));
    when(contentProvider.available()).thenReturn(true);
    when(reviewService.review(any())).thenReturn(completed());

    facade.review(1L);

    assertThat(inProgress.isInProgress(1L)).isFalse();
  }

  @Test
  @DisplayName("Замок отпускается и когда проверка провалилась")
  void releasesLockAfterFailure() {
    when(loader.load(1L)).thenThrow(new OpenTaskAnswerNotFoundException(1L));

    assertThatThrownBy(() -> facade.review(1L)).isInstanceOf(OpenTaskAnswerNotFoundException.class);
    assertThat(inProgress.isInProgress(1L)).isFalse();
  }

  @Test
  @DisplayName("Несданный ответ отсеивается до обращения к модели")
  void rejectsDraftAnswer() {
    when(loader.load(1L)).thenReturn(Optional.empty());

    AiReviewOutcome outcome = facade.review(1L);

    assertThat(((AiReviewOutcome.Rejected) outcome).reason()).isEqualTo(ReviewRejection.ANSWER_NOT_SUBMITTED);
    verify(reviewService, never()).review(any());
  }

  @Test
  @DisplayName("Пока содержимое файлов недоступно, проверка честно отказывает")
  void rejectsWhenContentUnavailable() {
    when(loader.load(1L)).thenReturn(Optional.of(input()));
    when(contentProvider.available()).thenReturn(false);

    AiReviewOutcome outcome = facade.review(1L);

    assertThat(((AiReviewOutcome.Rejected) outcome).reason()).isEqualTo(ReviewRejection.CONTENT_UNAVAILABLE);
    verify(reviewService, never()).review(any());
  }

  @Test
  @DisplayName("Отказ в историю не пишется: там должны быть только вердикты")
  void doesNotRecordRejection() {
    when(loader.load(1L)).thenReturn(Optional.of(input()));
    when(contentProvider.available()).thenReturn(true);
    when(reviewService.review(any()))
        .thenReturn(new AiReviewOutcome.Rejected(ReviewRejection.PROVIDERS_EXHAUSTED));

    facade.review(1L);

    verify(recorder, never()).record(anyLong(), any());
  }

  @Test
  @DisplayName("История отдаётся целиком: администратор может вернуться к прежней оценке")
  void returnsWholeHistory() {
    OpenTaskAiReview first = mock(OpenTaskAiReview.class);
    OpenTaskAiReview second = mock(OpenTaskAiReview.class);
    when(recorder.findHistory(1L)).thenReturn(List.of(second, first));
    when(mapper.toOutcome(any())).thenReturn(completed());

    assertThat(facade.findHistory(1L)).hasSize(2);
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
