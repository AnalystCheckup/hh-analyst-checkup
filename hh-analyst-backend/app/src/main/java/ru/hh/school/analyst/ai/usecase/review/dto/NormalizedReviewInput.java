package ru.hh.school.analyst.ai.usecase.review.dto;

import ru.hh.school.analyst.ai.provider.ContentBlock;

import java.util.List;

/**
 * Результат входного гейта: текст нормализован, блоки размечены приоритетами, состав проверен.
 *
 * @param stablePrefix        условие и схема оценивания — побайтово одинаковы для всех ответов
 *                            на одно задание, чтобы провайдер мог переиспользовать кеш префикса
 * @param normalizedAnswerText содержимое ответа одной строкой; именно против него проверяются
 *                            цитаты из вердикта модели, поэтому текст должен быть той же
 *                            нормализации, что и отправленный в запросе
 */
public record NormalizedReviewInput(
    ReviewInput.Trace trace,
    String stablePrefix,
    List<ContentBlock> blocks,
    int maxScore,
    String normalizedAnswerText
) {

  public NormalizedReviewInput {
    blocks = List.copyOf(blocks == null ? List.of() : blocks);
  }
}
