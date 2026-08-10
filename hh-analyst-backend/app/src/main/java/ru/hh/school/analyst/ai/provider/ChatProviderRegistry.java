package ru.hh.school.analyst.ai.provider;

import java.util.List;

/**
 * Каскад провайдеров в порядке опроса.
 *
 * <p>Отдельный тип вместо инъекции коллекции бинов нужен потому, что состав каскада определяется
 * конфигурацией, а не набором классов: одна и та же реализация участвует несколько раз с разными
 * моделями, а запись без ключа не участвует вовсе.
 */
public record ChatProviderRegistry(List<ChatProvider> ordered) {

  public ChatProviderRegistry {
    ordered = List.copyOf(ordered == null ? List.of() : ordered);
  }

  public boolean isEmpty() {
    return ordered.isEmpty();
  }
}
