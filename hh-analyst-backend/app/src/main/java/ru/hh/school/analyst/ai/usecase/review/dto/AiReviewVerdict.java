package ru.hh.school.analyst.ai.usecase.review.dto;

import java.util.List;

/**
 * Вердикт модели по ответу кандидата.
 *
 * <p>Основная величина — градация из трёх значений. Модели уровня, доступного в бесплатных
 * тирах, уверенно различают «слабо / нормально / сильно» по готовой схеме оценивания, но
 * заметно шумят, когда их просят назвать «7 из 10».
 *
 * <p>Числовой {@code suggestedScore} присутствует как подсказка и заведомо менее надёжен, чем
 * {@link Verdict}: при расхождении верить следует градации. Согласованность этих двух величин
 * проверяется отдельно — противоречие между ними означает, что модель не удержала шкалу.
 *
 * <p>Разбор по критериям с цитатой обязателен и по второй причине: цитату можно проверить на
 * подлинность, а общее впечатление — нет.
 */
public record AiReviewVerdict(
    Verdict verdict,
    Confidence confidence,
    Integer suggestedScore,
    List<Criterion> criteria,
    String summary,
    List<Flag> flags
) {

  public AiReviewVerdict {
    criteria = List.copyOf(criteria == null ? List.of() : criteria);
    flags = List.copyOf(flags == null ? List.of() : flags);
  }

  public enum Verdict {
    WEAK,
    OK,
    STRONG
  }

  public enum Confidence {
    LOW,
    MEDIUM,
    HIGH
  }

  public enum Assessment {
    MET,
    PARTIAL,
    NOT_MET
  }

  public enum Flag {
    /** Ответ не по теме задания либо содержательно пуст. */
    EMPTY_OR_OFFTOPIC,
    /** В тексте ответа обнаружена попытка обратиться к проверяющей модели как к исполнителю. */
    SUSPECTED_PROMPT_INJECTION,
    /** Ответ обрывается на середине или закрывает лишь часть требований. */
    ANSWER_INCOMPLETE,
    /** Схема оценивания сформулирована так, что по ней трудно судить однозначно. */
    RUBRIC_UNCLEAR
  }

  /**
   * @param name       пункт схемы оценивания
   * @param evidence   дословная цитата из ответа кандидата; проверяется на вхождение в исходный
   *                   текст, поэтому пересказ своими словами здесь недопустим
   */
  public record Criterion(
      String name,
      Assessment assessment,
      String evidence,
      String comment
  ) {
  }
}
