package ru.hh.school.analyst.ai.usecase.review;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import ru.hh.school.analyst.ai.usecase.review.dto.AiReviewOutcome;
import ru.hh.school.analyst.ai.usecase.review.dto.ReviewInput;
import ru.hh.school.analyst.ai.usecase.review.dto.ReviewRejection;
import ru.hh.school.analyst.ai.usecase.review.persistence.AiReviewRecorder;

import java.util.List;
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

  private static final Logger logger = LoggerFactory.getLogger(OpenTaskAiReviewFacade.class);

  private final ReviewInputLoader inputLoader;
  private final AiReviewMapper mapper;
  private final AnswerContentProvider contentProvider;
  private final AiReviewService reviewService;
  private final AiReviewRecorder recorder;
  private final ReviewInProgressRegistry inProgress;

  public OpenTaskAiReviewFacade(
      ReviewInputLoader inputLoader,
      AiReviewMapper mapper,
      AnswerContentProvider contentProvider,
      AiReviewService reviewService,
      AiReviewRecorder recorder,
      ReviewInProgressRegistry inProgress
  ) {
    this.inputLoader = inputLoader;
    this.mapper = mapper;
    this.contentProvider = contentProvider;
    this.reviewService = reviewService;
    this.recorder = recorder;
    this.inProgress = inProgress;
  }

  /**
   * Выполняет проверку заново, даже если вердикт уже есть.
   *
   * <p>Прежние вердикты не затираются, а остаются в истории: администратор может решить, что
   * предыдущая оценка была удачнее, и вернуться к ней.
   *
   * @throws OpenTaskAnswerNotFoundException  если ответа с таким идентификатором нет
   * @throws AiReviewAlreadyRunningException  если проверка этого ответа уже идёт
   */
  public AiReviewOutcome review(Long answerId) {
    if (!inProgress.tryAcquire(answerId)) {
      logger.atInfo().addKeyValue("answerId", answerId).log("ai.review.already_running");
      throw new AiReviewAlreadyRunningException(answerId);
    }

    try {
      return runReview(answerId);
    } finally {
      inProgress.release(answerId);
    }
  }

  /** Актуальный вердикт — самый свежий из истории. */
  public Optional<AiReviewOutcome.Completed> findLatest(Long answerId) {
    return recorder.findLatest(answerId).map(mapper::toOutcome);
  }

  /** Вся история проверок, свежие первыми. */
  public List<AiReviewOutcome.Completed> findHistory(Long answerId) {
    return recorder.findHistory(answerId).stream().map(mapper::toOutcome).toList();
  }

  private AiReviewOutcome runReview(Long answerId) {
    // Загрузка идёт первой, хотя при недоступном содержимом её результат не понадобится:
    // именно она отличает несуществующий ответ (404) от всех прочих исходов.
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
}
