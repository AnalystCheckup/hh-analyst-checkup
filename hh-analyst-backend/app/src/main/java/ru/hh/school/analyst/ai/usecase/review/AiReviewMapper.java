package ru.hh.school.analyst.ai.usecase.review;

import org.springframework.stereotype.Component;
import ru.hh.school.analyst.ai.orchestration.ExecutionMetadata;
import ru.hh.school.analyst.ai.provider.ChatUsage;
import ru.hh.school.analyst.ai.usecase.review.dto.AiReviewOutcome;
import ru.hh.school.analyst.ai.usecase.review.dto.AiReviewVerdict;
import ru.hh.school.analyst.ai.usecase.review.persistence.OpenTaskAiReview;
import tools.jackson.core.type.TypeReference;
import tools.jackson.databind.ObjectMapper;

import java.util.List;

/**
 * Восстанавливает вердикт из сохранённой записи.
 *
 * <p>Нужен, чтобы повторное открытие ответа выглядело для вызывающей стороны так же, как первая
 * проверка: разницы между «только что посчитали» и «достали из базы» снаружи быть не должно.
 */
@Component
public class AiReviewMapper {

  private static final TypeReference<List<AiReviewVerdict.Criterion>> CRITERIA =
      new TypeReference<>() {
      };
  private static final TypeReference<List<AiReviewVerdict.Flag>> FLAGS =
      new TypeReference<>() {
      };
  private static final TypeReference<List<String>> LABELS =
      new TypeReference<>() {
      };

  private final ObjectMapper objectMapper;

  public AiReviewMapper(ObjectMapper objectMapper) {
    this.objectMapper = objectMapper;
  }

  public AiReviewOutcome.Completed toOutcome(OpenTaskAiReview review) {
    AiReviewVerdict verdict = new AiReviewVerdict(
        review.getVerdict(),
        review.getConfidence(),
        review.getSuggestedScore(),
        objectMapper.readValue(review.getCriteria(), CRITERIA),
        review.getSummary(),
        objectMapper.readValue(review.getFlags(), FLAGS));

    ExecutionMetadata metadata = new ExecutionMetadata(
        review.getProvider(),
        review.getModel(),
        review.getAttempts() == null ? 0 : review.getAttempts(),
        new ChatUsage(
            review.getInputTokens() == null ? 0 : review.getInputTokens(),
            review.getOutputTokens() == null ? 0 : review.getOutputTokens()),
        objectMapper.readValue(review.getTruncatedLabels(), LABELS),
        review.getLatencyMs() == null ? 0 : review.getLatencyMs());

    return new AiReviewOutcome.Completed(
        verdict, metadata, review.getPromptVersion(),
        review.getMaxScore() == null ? 0 : review.getMaxScore());
  }
}
