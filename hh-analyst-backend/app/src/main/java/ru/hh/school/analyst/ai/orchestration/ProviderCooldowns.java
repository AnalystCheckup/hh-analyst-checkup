package ru.hh.school.analyst.ai.orchestration;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Помнит, к каким провайдерам сейчас ходить бессмысленно.
 *
 * <p>Без этой памяти каскад, упёршийся в суточную квоту, будет ломиться в тот же провайдер при
 * каждой следующей проверке: получать отказ, тратить время ревьювера и только потом идти дальше.
 * Суточные квоты сбрасываются в полночь UTC, поэтому исчерпанный провайдер отставляется именно
 * до неё.
 *
 * <p>Состояние живёт в памяти процесса. При нескольких экземплярах приложения каждый узнаёт об
 * исчерпании самостоятельно — это осознанное упрощение: цена ошибки равна одному лишнему запросу
 * на экземпляр в сутки.
 */
@Component
public class ProviderCooldowns {

  private static final Logger logger = LoggerFactory.getLogger(ProviderCooldowns.class);

  private final Map<String, Instant> suspendedUntil = new ConcurrentHashMap<>();
  private final Clock clock;

  public ProviderCooldowns() {
    this(Clock.systemUTC());
  }

  ProviderCooldowns(Clock clock) {
    this.clock = clock;
  }

  public boolean available(String provider) {
    Instant until = suspendedUntil.get(provider);
    if (until == null) {
      return true;
    }
    if (!clock.instant().isBefore(until)) {
      suspendedUntil.remove(provider);
      return true;
    }
    return false;
  }

  /** Суточная квота исчерпана: провайдер вернётся в строй только после сброса в полночь UTC. */
  public void suspendUntilQuotaReset(String provider) {
    Instant reset = clock.instant()
        .atZone(ZoneOffset.UTC)
        .toLocalDate()
        .plusDays(1)
        .atStartOfDay(ZoneOffset.UTC)
        .toInstant();

    suspend(provider, reset, "daily quota exhausted");
  }

  public void suspendFor(String provider, Duration duration) {
    suspend(provider, clock.instant().plus(duration), "rate limited");
  }

  private void suspend(String provider, Instant until, String reason) {
    suspendedUntil.put(provider, until);
    logger.atInfo()
        .addKeyValue("provider", provider)
        .addKeyValue("until", until)
        .addKeyValue("reason", reason)
        .log("ai.cascade.provider.suspended");
  }
}
