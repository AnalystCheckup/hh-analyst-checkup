package ru.hh.school.analyst.ai.usecase.review;

import org.springframework.stereotype.Service;
import ru.hh.school.analyst.ai.usecase.review.dto.AiReviewOutcome;
import ru.hh.school.analyst.ai.usecase.review.dto.ReviewInput;
import ru.hh.school.analyst.ai.usecase.review.dto.ReviewRejection;
import ru.hh.school.analyst.ai.usecase.review.persistence.AiReviewRecorder;

import java.util.Optional;

/**
 * Точка входа предварительной проверки: от идентификатора ответа до сохранённого вердикта.
 *
 * <p>Транзакциями намеренно не управляет. Обращение к модели занимает десятки секунд, и держать
 * всё это время соединение с базой нельзя — поэтому чтение и запись живут в соседних компонентах,
 * каждый в своей короткой транзакции, а ожидание происходит между ними.
 */
@Service
public class OpenTaskAiReviewFacade {

  private final ReviewInputLoader inputLoader;
  private final AiReviewMapper mapper;
  private final AnswerContentProvider contentProvider;
  private final AiReviewService reviewService;
  private final AiReviewRecorder recorder;

  public OpenTaskAiReviewFacade(
      ReviewInputLoader inputLoader,
      AiReviewMapper mapper,
      AnswerContentProvider contentProvider,
      AiReviewService reviewService,
      AiReviewRecorder recorder
  ) {
    this.inputLoader = inputLoader;
    this.mapper = mapper;
    this.contentProvider = contentProvider;
    this.reviewService = reviewService;
    this.recorder = recorder;
  }

  /**
   * Запускает проверку либо возвращает уже сохранённую.
   *
   * <p>Повторная проверка не выполняется намеренно: вердикт закрепляется за ответом, а суточные
   * квоты бесплатных площадок исчисляются сотнями запросов — тратить их на пересчёт того, что уже
   * посчитано, нельзя.
   *
   * @throws OpenTaskAnswerNotFoundException если ответа с таким идентификатором нет
   */
  public AiReviewOutcome reviewOrGetExisting(Long answerId) {
    Optional<AiReviewOutcome.Completed> existing = findExisting(answerId);
    if (existing.isPresent()) {
      return existing.get();
    }

    // Загрузка идёт первой, хотя при недоступном содержимом её результат не понадобится:
    // именно она отличает несуществующий ответ (404) от всех прочих исходов. Поменять местами
    // означало бы на любой ошибочный идентификатор отвечать «содержимое недоступно».
    Optional<ReviewInput> input = inputLoader.load(answerId);
    if (input.isEmpty()) {
      return new AiReviewOutcome.Rejected(ReviewRejection.ANSWER_NOT_SUBMITTED);
    }
    if (!contentProvider.available()) {
      return new AiReviewOutcome.Rejected(ReviewRejection.CONTENT_UNAVAILABLE);
    }

    AiReviewOutcome outcome = reviewService.review(input.get());
    if (outcome instanceof AiReviewOutcome.Completed completed) {
      recorder.record(answerId, completed);
    }

    return outcome;
  }

  public Optional<AiReviewOutcome.Completed> findExisting(Long answerId) {
    return recorder.findFor(answerId).map(mapper::toOutcome);
  }
}
