package ru.hh.school.analyst.ai.usecase.review.dto;

import java.util.Arrays;

/**
 * Причины, по которым предварительная проверка не состоялась, вместе с текстом для проверяющего.
 *
 * <p>Код нужен коду, а человеку нужно понимать, что делать дальше. Поэтому у каждой причины есть
 * признак {@code retryable}: часть отказов означает «повторять бесполезно, оценивайте руками»
 * (нет схемы оценивания, нечитаемые файлы), а часть — «сервис занят, вернитесь позже». Свести их
 * в одно сообщение значило бы либо гонять ревьювера по кнопке впустую, либо заставить его
 * вручную проверять то, что через минуту разобралось бы само.
 */
public enum ReviewRejection {

  NO_RUBRIC("У задания не заполнена схема оценивания — автоматическая проверка недоступна", false),
  INVALID_TASK("Задание заполнено не полностью — автоматическая проверка недоступна", false),
  EMPTY_ANSWER("В ответе нет файлов", false),
  EXTRACTION_FAILED("Не удалось прочитать файлы ответа — откройте их вручную", false),
  CONTENT_UNAVAILABLE("Чтение файлов ответа пока недоступно — оцените вручную", false),
  ANSWER_NOT_SUBMITTED("Ответ ещё не сдан: проверять нечего", false),
  TOO_SHORT("Ответ слишком короткий для автоматической проверки, оцените вручную", false),
  MALFORMED_JSON("Модель вернула неразборчивый ответ", true),
  SEMANTIC_REJECTED("Ответ модели не прошёл проверку достоверности", true),
  PROVIDERS_EXHAUSTED("Сервис проверки перегружен, попробуйте через несколько минут", true);

  private final String message;
  private final boolean retryable;

  ReviewRejection(String message, boolean retryable) {
    this.message = message;
    this.retryable = retryable;
  }

  /** Текст для проверяющего: говорит не о причине сбоя, а о том, что делать дальше. */
  public String message() {
    return message;
  }

  /** true — имеет смысл повторить позже; false — результат не изменится. */
  public boolean retryable() {
    return retryable;
  }

  public String code() {
    return name();
  }

  /**
   * Коды приходят из гейтов строками, в том числе из универсального {@code gate}, который о
   * причинах проверки заданий не знает. Незнакомый код трактуем как повторяемый: показать
   * «попробуйте позже» на самом деле неповторяемой ошибке дешевле, чем отправить проверяющего
   * разбираться руками там, где хватило бы одной кнопки.
   */
  public static ReviewRejection from(String code) {
    return Arrays.stream(values())
        .filter(rejection -> rejection.name().equals(code))
        .findFirst()
        .orElse(PROVIDERS_EXHAUSTED);
  }
}
