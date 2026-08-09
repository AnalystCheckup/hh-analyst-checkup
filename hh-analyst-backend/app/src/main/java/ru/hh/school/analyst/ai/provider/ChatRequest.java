package ru.hh.school.analyst.ai.provider;

import java.util.List;

/**
 * Запрос к модели, собранный usecase'ом.
 *
 * <p>Порядок частей выбран ради кеша префикса: {@code systemPrompt} и {@code stablePrefix} должны
 * быть побайтово одинаковыми между запросами по одному заданию, поэтому всё меняющееся от
 * кандидата к кандидату живёт только в {@code blocks}. У части провайдеров кешированные токены
 * не засчитываются в лимит, а при одном задании на десятки кандидатов это основная экономия.
 *
 * @param stablePrefix   условие и схема оценивания — одинаковы для всех ответов на задание
 * @param responseSchema JSON Schema ожидаемого ответа, уходит в {@code response_format}
 */
public record ChatRequest(
    String systemPrompt,
    String stablePrefix,
    List<ContentBlock> blocks,
    String responseSchema
) {

  public ChatRequest {
    if (systemPrompt == null || systemPrompt.isBlank()) {
      throw new IllegalArgumentException("System prompt is required");
    }
    if (stablePrefix == null || stablePrefix.isBlank()) {
      throw new IllegalArgumentException("Stable prefix is required");
    }
    if (responseSchema == null || responseSchema.isBlank()) {
      throw new IllegalArgumentException("Response schema is required");
    }
    blocks = List.copyOf(blocks == null ? List.of() : blocks);
  }
}
