package ru.hh.school.analyst.ai.provider.openai;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpHeaders;
import ru.hh.school.analyst.ai.provider.ProviderError;

import java.time.Duration;

import static org.assertj.core.api.Assertions.assertThat;

class RateLimitHeadersTest {

  @Test
  @DisplayName("retry-after числом читается как секунды")
  void parsesRetryAfterSeconds() {
    assertThat(RateLimitHeaders.retryAfter(headers(RateLimitHeaders.RETRY_AFTER, "30")))
        .isEqualTo(Duration.ofSeconds(30));
  }

  @Test
  @DisplayName("Составная запись вида 2m59.56s разбирается целиком")
  void parsesCompoundDuration() {
    assertThat(RateLimitHeaders.retryAfter(headers(RateLimitHeaders.RESET_REQUESTS, "2m59.56s")))
        .isEqualTo(Duration.ofMinutes(2).plusMillis(59560));
  }

  @Test
  @DisplayName("Миллисекунды не путаются с минутами")
  void parsesMilliseconds() {
    assertThat(RateLimitHeaders.retryAfter(headers(RateLimitHeaders.RESET_TOKENS, "300ms")))
        .isEqualTo(Duration.ofMillis(300));
  }

  @Test
  @DisplayName("Из двух счётчиков берётся тот, ждать которого дольше")
  void takesLongerOfTwoResets() {
    HttpHeaders headers = new HttpHeaders();
    headers.set(RateLimitHeaders.RESET_REQUESTS, "5s");
    headers.set(RateLimitHeaders.RESET_TOKENS, "1m");

    assertThat(RateLimitHeaders.retryAfter(headers)).isEqualTo(Duration.ofMinutes(1));
  }

  @Test
  @DisplayName("Неразборчивое значение лучше не угадывать")
  void returnsNullForUnparseableValue() {
    assertThat(RateLimitHeaders.retryAfter(headers(RateLimitHeaders.RETRY_AFTER, "Wed, 21 Oct 2026 07:28:00 GMT")))
        .isNull();
    assertThat(RateLimitHeaders.retryAfter(new HttpHeaders())).isNull();
  }

  @Test
  @DisplayName("Сброс через минуты — минутная квота, через часы — суточная")
  void distinguishesQuotaScope() {
    assertThat(RateLimitHeaders.scope(headers(RateLimitHeaders.RETRY_AFTER, "45")))
        .isEqualTo(ProviderError.RateLimitScope.MINUTE);
    assertThat(RateLimitHeaders.scope(headers(RateLimitHeaders.RESET_REQUESTS, "7h12m")))
        .isEqualTo(ProviderError.RateLimitScope.DAY);
  }

  @Test
  @DisplayName("Минутное окно в имени заголовка исключает суточную квоту")
  void recognizesMinuteWindowHeaders() {
    HttpHeaders headers = new HttpHeaders();
    headers.set("x-ratelimit-limit-req-minute", "188");
    headers.set("x-ratelimit-remaining-tokens-minute", "624984");

    assertThat(RateLimitHeaders.scope(headers)).isEqualTo(ProviderError.RateLimitScope.MINUTE);
  }

  @Test
  @DisplayName("Без данных считаем квоту минутной: потерять провайдера на сутки дороже")
  void defaultsToMinuteScope() {
    assertThat(RateLimitHeaders.scope(new HttpHeaders()))
        .isEqualTo(ProviderError.RateLimitScope.MINUTE);
  }

  private HttpHeaders headers(String name, String value) {
    HttpHeaders headers = new HttpHeaders();
    headers.set(name, value);
    return headers;
  }
}
