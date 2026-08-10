package ru.hh.school.analyst.ai.orchestration;

/**
 * Итог прохода по каскаду: разобранный и проверенный результат либо отказ.
 *
 * <p>Отказ не несёт частичных данных намеренно. Оценка закрепляется за ответом навсегда и ретрая
 * по решению ревьювера не предусмотрено, поэтому записать «почти получилось» означало бы
 * закрепить мусор без возможности исправить.
 *
 * @param <T> тип разобранного ответа модели
 */
public sealed interface CascadeResult<T> {

  record Completed<T>(T value, ExecutionMetadata metadata) implements CascadeResult<T> {
  }

  record Failed<T>(String code, String detail) implements CascadeResult<T> {
  }
}
