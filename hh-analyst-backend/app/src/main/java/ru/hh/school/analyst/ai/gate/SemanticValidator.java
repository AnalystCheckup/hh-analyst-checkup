package ru.hh.school.analyst.ai.gate;

import java.util.Optional;

/**
 * Проверка смысла разобранного ответа — в отличие от {@link ResponseGate}, который отвечает
 * только за форму.
 *
 * <p>Граница проведена так намеренно: синтаксис универсален и живёт в {@code gate}, а что
 * считать осмысленным ответом, знает конкретный usecase.
 *
 * @param <T> тип проверяемого значения
 */
@FunctionalInterface
public interface SemanticValidator<T> {

  /**
   * @return пусто, если возражений нет; иначе причина отказа
   */
  Optional<String> check(T value);
}
