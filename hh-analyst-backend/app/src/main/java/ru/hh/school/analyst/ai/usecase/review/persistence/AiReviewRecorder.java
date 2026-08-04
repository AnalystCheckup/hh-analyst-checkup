package ru.hh.school.analyst.ai.usecase.review.persistence;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import ru.hh.school.analyst.ai.usecase.review.dto.AiReviewOutcome;
import ru.hh.school.analyst.submission.repository.OpenTaskAnswerRepository;
import tools.jackson.databind.ObjectMapper;

import java.util.List;
import java.util.Optional;

/**
 * Сохраняет вердикт предварительной проверки.
 *
 * <p>Вынесено из {@code AiReviewService} намеренно: тот ходит в сеть и не должен владеть
 * транзакцией — иначе соединение с базой удерживалось бы всё время ожидания модели, а это
 * десятки секунд.
 */
@Service
public class AiReviewRecorder {

  private static final Logger logger = LoggerFactory.getLogger(AiReviewRecorder.class);

  private final OpenTaskAiReviewRepository repository;
  private final OpenTaskAnswerRepository answerRepository;
  private final ObjectMapper objectMapper;

  public AiReviewRecorder(
      OpenTaskAiReviewRepository repository,
      OpenTaskAnswerRepository answerRepository,
      ObjectMapper objectMapper
  ) {
    this.repository = repository;
    this.answerRepository = answerRepository;
    this.objectMapper = objectMapper;
  }

  /** Актуальный вердикт: самый свежий из истории проверок этого ответа. */
  @Transactional(readOnly = true)
  public Optional<OpenTaskAiReview> findLatest(Long answerId) {
    return repository.findFirstByAnswerIdOrderByCreatedAtDesc(answerId);
  }

  /** Вся история, свежие первыми. */
  @Transactional(readOnly = true)
  public List<OpenTaskAiReview> findHistory(Long answerId) {
    return repository.findAllByAnswerIdOrderByCreatedAtDesc(answerId);
  }

  @Transactional(readOnly = true)
  public boolean alreadyReviewed(Long answerId) {
    return repository.existsByAnswerId(answerId);
  }

  @Transactional
  public OpenTaskAiReview record(Long answerId, AiReviewOutcome.Completed completed) {
    OpenTaskAiReview review = new OpenTaskAiReview();
    // Ссылка без загрузки: сущность нужна только чтобы проставить внешний ключ.
    review.setAnswer(answerRepository.getReferenceById(answerId));

    var verdict = completed.verdict();
    review.setVerdict(verdict.verdict());
    review.setConfidence(verdict.confidence());
    review.setSuggestedScore(verdict.suggestedScore());
    review.setMaxScore(completed.maxScore());
    review.setSummary(verdict.summary());
    review.setCriteria(objectMapper.writeValueAsString(verdict.criteria()));
    review.setFlags(objectMapper.writeValueAsString(verdict.flags()));

    var metadata = completed.metadata();
    review.setProvider(metadata.provider());
    review.setModel(metadata.model());
    review.setPromptVersion(completed.promptVersion());
    review.setTruncatedLabels(objectMapper.writeValueAsString(metadata.truncatedLabels()));
    review.setInputTokens(metadata.usage().inputTokens());
    review.setOutputTokens(metadata.usage().outputTokens());
    review.setLatencyMs(metadata.latencyMs());
    review.setAttempts(metadata.attempts());

    OpenTaskAiReview saved = repository.save(review);

    logger.atInfo()
        .addKeyValue("answerId", answerId)
        .addKeyValue("reviewId", saved.getId())
        .addKeyValue("provider", metadata.provider())
        .addKeyValue("promptVersion", completed.promptVersion())
        .log("ai.review.recorded");

    return saved;
  }
}
