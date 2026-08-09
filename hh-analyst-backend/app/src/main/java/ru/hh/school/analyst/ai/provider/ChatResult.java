package ru.hh.school.analyst.ai.provider;

import java.util.List;

/** Итог обращения к провайдеру: сырой ответ модели либо типизированная ошибка. */
public sealed interface ChatResult {

  /**
   * @param rawContent      текст ответа модели как есть; разбирать и проверять его — дело гейта,
   *                        провайдер не решает, годится ответ или нет
   * @param truncatedLabels метки блоков, урезанных ради бюджета; попадают в метаданные оценки,
   *                        иначе потом не объяснить, почему модель не увидела часть ответа
   */
  record Success(
      String rawContent,
      ChatUsage usage,
      List<String> truncatedLabels
  ) implements ChatResult {

    public Success {
      truncatedLabels = List.copyOf(truncatedLabels == null ? List.of() : truncatedLabels);
    }
  }

  record Failure(ProviderError error) implements ChatResult {

    public Failure {
      if (error == null) {
        throw new IllegalArgumentException("Failure requires an error");
      }
    }
  }
}
