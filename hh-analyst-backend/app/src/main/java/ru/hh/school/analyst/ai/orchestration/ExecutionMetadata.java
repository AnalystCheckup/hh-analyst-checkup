package ru.hh.school.analyst.ai.orchestration;

import ru.hh.school.analyst.ai.provider.ChatUsage;

import java.util.List;

/**
 * Обстоятельства получения результата.
 *
 * <p>Сохраняется вместе с оценкой. Оценка закрепляется за ответом навсегда, а каскад мог тихо
 * переключиться на другого провайдера с другой строгостью суждения — без этих полей расхождение
 * между вердиктами по соседним ответам объяснить будет нечем.
 *
 * @param truncatedLabels метки блоков, не поместившихся в бюджет: если модель не увидела половину
 *                        ответа, это должно быть видно проверяющему, а не выясняться постфактум
 */
public record ExecutionMetadata(
    String provider,
    String model,
    int attempts,
    ChatUsage usage,
    List<String> truncatedLabels,
    long latencyMs
) {

  public ExecutionMetadata {
    truncatedLabels = List.copyOf(truncatedLabels == null ? List.of() : truncatedLabels);
  }
}
