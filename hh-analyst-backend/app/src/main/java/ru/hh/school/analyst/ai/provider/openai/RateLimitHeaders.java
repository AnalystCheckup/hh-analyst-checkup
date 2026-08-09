package ru.hh.school.analyst.ai.provider.openai;

import org.springframework.http.HttpHeaders;
import ru.hh.school.analyst.ai.provider.ProviderError;

import java.time.Duration;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * Разбор заголовков ограничения частоты у OpenAI-совместимых провайдеров.
 *
 * <p>От этого разбора зависит, отставить провайдера на секунду или до конца суток, поэтому
 * ошибиться здесь дороже, чем кажется: неверно принятая суточная квота за минутную заставит
 * каскад ломиться в мёртвый провайдер при каждой проверке.
 *
 * <p>Провайдеры сообщают время сброса по-разному: числом секунд, HTTP-датой или строкой вида
 * {@code 2m59.56s}. Разбираются все три; когда не разобралось ничего, лучше промолчать, чем
 * угадать — вызывающая сторона тогда применит настроенную по умолчанию паузу.
 */
public final class RateLimitHeaders {

  public static final String RETRY_AFTER = "retry-after";
  public static final String RESET_REQUESTS = "x-ratelimit-reset-requests";
  public static final String RESET_TOKENS = "x-ratelimit-reset-tokens";

  /**
   * Часть площадок вместо времени сброса присылает только размер минутного окна — например
   * Mistral с его {@code x-ratelimit-limit-req-minute}. Времени ожидания оттуда не извлечь, но
   * сам факт таких заголовков означает, что квота минутная, а не суточная, и провайдера не надо
   * снимать до конца дня.
   */
  private static final String MINUTE_WINDOW_MARKER = "-minute";

  /** Сброс дальше этого горизонта означает суточную квоту, а не минутную. */
  private static final Duration DAILY_HORIZON = Duration.ofHours(1);

  private static final Pattern COMPOUND_DURATION =
      Pattern.compile("^(?:(\\d+)h)?(?:(\\d+)m)?(?:([\\d.]+)s)?$");

  private RateLimitHeaders() {
  }

  /**
   * Ближайший момент, когда провайдер снова примет запрос.
   *
   * @return {@code null}, если провайдер ничего внятного не сообщил
   */
  public static Duration retryAfter(HttpHeaders headers) {
    Duration explicit = parse(headers.getFirst(RETRY_AFTER));
    if (explicit != null) {
      return explicit;
    }

    Duration requests = parse(headers.getFirst(RESET_REQUESTS));
    Duration tokens = parse(headers.getFirst(RESET_TOKENS));

    if (requests == null) {
      return tokens;
    }
    if (tokens == null) {
      return requests;
    }
    // Упёрлись в оба счётчика — ждать придётся дольший из них.
    return requests.compareTo(tokens) >= 0 ? requests : tokens;
  }

  /**
   * Минутная квота или суточная.
   *
   * <p>Различаем по горизонту сброса: провайдеры не сообщают тип квоты явно, но минутные окна
   * всегда укладываются в минуты, а суточные измеряются часами. Когда данных нет вовсе, считаем
   * квоту минутной — ошибиться в эту сторону дешевле: лишний запрос завтра стоит меньше, чем
   * потерянный на весь день работоспособный провайдер.
   */
  public static ProviderError.RateLimitScope scope(HttpHeaders headers) {
    if (declaresMinuteWindow(headers)) {
      return ProviderError.RateLimitScope.MINUTE;
    }

    Duration retryAfter = retryAfter(headers);
    return retryAfter != null && retryAfter.compareTo(DAILY_HORIZON) >= 0
        ? ProviderError.RateLimitScope.DAY
        : ProviderError.RateLimitScope.MINUTE;
  }

  private static boolean declaresMinuteWindow(HttpHeaders headers) {
    return headers.headerNames().stream()
        .map(name -> name.toLowerCase(java.util.Locale.ROOT))
        .anyMatch(name -> name.startsWith("x-ratelimit-") && name.endsWith(MINUTE_WINDOW_MARKER));
  }

  private static Duration parse(String value) {
    if (value == null || value.isBlank()) {
      return null;
    }

    String trimmed = value.strip();
    if (trimmed.endsWith("ms")) {
      return parseNumber(trimmed.substring(0, trimmed.length() - 2),
          millis -> Duration.ofMillis(Math.round(millis)));
    }

    Matcher matcher = COMPOUND_DURATION.matcher(trimmed);
    if (matcher.matches() && matcher.group(0).matches(".*[hms].*")) {
      return compound(matcher);
    }

    // Голое число — секунды, как предписывает retry-after.
    return parseNumber(trimmed, seconds -> Duration.ofMillis(Math.round(seconds * 1000)));
  }

  private static Duration compound(Matcher matcher) {
    Duration total = Duration.ZERO;
    if (matcher.group(1) != null) {
      total = total.plusHours(Long.parseLong(matcher.group(1)));
    }
    if (matcher.group(2) != null) {
      total = total.plusMinutes(Long.parseLong(matcher.group(2)));
    }
    if (matcher.group(3) != null) {
      total = total.plusMillis(Math.round(Double.parseDouble(matcher.group(3)) * 1000));
    }
    return total;
  }

  private static Duration parseNumber(String value, java.util.function.DoubleFunction<Duration> mapper) {
    try {
      return mapper.apply(Double.parseDouble(value.strip()));
    } catch (NumberFormatException e) {
      // Встречается HTTP-дата: разбирать её смысла нет, вызывающая сторона возьмёт свой дефолт.
      return null;
    }
  }
}
