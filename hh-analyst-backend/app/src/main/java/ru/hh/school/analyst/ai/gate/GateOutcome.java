package ru.hh.school.analyst.ai.gate;

/**
 * Решение гейта: данные приняты либо отклонены с указанием причины.
 *
 * <p>Гейт только выносит вердикт и никого не вызывает — что делать с отказом (повторить,
 * сменить провайдера, прекратить) решает оркестратор. Если бы гейт сам ходил к провайдерам,
 * ответственности размазались бы и каскад стало бы невозможно тестировать отдельно.
 *
 * @param <T> тип принятого значения
 */
public sealed interface GateOutcome<T> {

  record Accepted<T>(T value) implements GateOutcome<T> {
  }

  /**
   * @param code   машинный код причины — по нему оркестратор выбирает переход
   * @param detail человекочитаемая подробность для логов
   */
  record Rejected<T>(String code, String detail) implements GateOutcome<T> {
  }

  static <T> GateOutcome<T> accepted(T value) {
    return new Accepted<>(value);
  }

  static <T> GateOutcome<T> rejected(String code, String detail) {
    return new Rejected<>(code, detail);
  }

  default boolean isAccepted() {
    return this instanceof Accepted<T>;
  }
}
