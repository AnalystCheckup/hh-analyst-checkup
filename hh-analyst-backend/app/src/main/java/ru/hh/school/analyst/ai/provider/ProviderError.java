package ru.hh.school.analyst.ai.provider;

import java.time.Duration;

/**
 * Ошибка провайдера в форме, по которой оркестратор выбирает переход: повторить того же,
 * уйти к следующему или снять провайдера до конца суток.
 *
 * <p>Различать причины обязательно. Разница между «упёрлись в минутную квоту» и «исчерпали
 * суточную» — это разница между «подождать секунду» и «сегодня к этому провайдеру больше не
 * ходить»; без неё каскад либо тупит, либо вхолостую жжёт остаток лимита.
 *
 * @param retryAfter подсказка провайдера о времени ожидания; {@code null}, если её не прислали
 * @param scope      заполняется только для {@link Kind#RATE_LIMITED}
 */
public record ProviderError(
    Kind kind,
    String message,
    Duration retryAfter,
    RateLimitScope scope
) {

  public enum Kind {
    /** Превышена квота запросов или токенов; конкретика в {@link #scope()}. */
    RATE_LIMITED,
    /** 5xx, таймаут, обрыв соединения — имеет смысл повторить того же провайдера. */
    TRANSIENT,
    /** Ответ не разобрать или он не прошёл гейт. */
    MALFORMED,
    /** Запрос не помещается в бюджет даже после вытеснения блоков. */
    INPUT_TOO_LARGE,
    /** Ключ неверен или отозван. Не штатная ситуация: требует внимания, а не тихого фейловера. */
    AUTH_ERROR,
    /** Модель пропала из каталога провайдера — у части провайдеров это происходит без предупреждения. */
    MODEL_UNAVAILABLE
  }

  public enum RateLimitScope {
    MINUTE,
    DAY
  }

  public static ProviderError rateLimited(RateLimitScope scope, Duration retryAfter, String message) {
    return new ProviderError(Kind.RATE_LIMITED, message, retryAfter, scope);
  }

  public static ProviderError of(Kind kind, String message) {
    return new ProviderError(kind, message, null, null);
  }

  /** Провайдер выбыл до сброса суточной квоты: повторять к нему обращения внутри дня бессмысленно. */
  public boolean exhaustedForDay() {
    return kind == Kind.RATE_LIMITED && scope == RateLimitScope.DAY;
  }
}
