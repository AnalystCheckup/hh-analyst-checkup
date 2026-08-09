package ru.hh.school.analyst.ai.usecase.review.dto;

import java.time.Instant;
import java.util.List;

/**
 * Вход предварительной проверки: всё, что нужно для суждения, плюс данные для трассировки.
 *
 * <p>Разделение на {@code trace} и остальное существенно: в промпт уходят только условие,
 * схема оценивания и содержимое ответа. Идентификаторы и время сдачи модели не показываются —
 * они нужны, чтобы связать результат с ответом, а не чтобы по ним судить.
 */
public record ReviewInput(
    Trace trace,
    TaskContext task,
    AnswerContext answer
) {

  /** Служебная часть: в запрос к модели не попадает. */
  public record Trace(Long answerId, Long taskId, Instant submittedAt) {
  }

  /**
   * Постановка задачи. Одинакова для всех кандидатов по одному заданию, поэтому целиком
   * укладывается в стабильный префикс запроса.
   *
   * @param markingScheme схема оценивания — основа суждения; без неё проверка не запускается
   */
  public record TaskContext(
      String title,
      String conditionText,
      String markingScheme,
      int maxScore,
      boolean withCoding,
      List<Attachment> attachments
  ) {

    public TaskContext {
      attachments = List.copyOf(attachments == null ? List.of() : attachments);
    }
  }

  /** Файл, приложенный к самому заданию: исходные данные, с которыми работал кандидат. */
  public record Attachment(String filename, BlockKind kind, String text) {
  }

  public record AnswerContext(List<AnswerBlock> blocks) {

    public AnswerContext {
      blocks = List.copyOf(blocks == null ? List.of() : blocks);
    }
  }

  /**
   * @param extractionOk false, если содержимое файла не удалось извлечь; такой блок в запрос
   *                     не попадает, а если нечитаемы все — проверка не запускается вовсе
   */
  public record AnswerBlock(String filename, BlockKind kind, String text, boolean extractionOk) {
  }
}
