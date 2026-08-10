package ru.hh.school.analyst.config.properties;

import jakarta.validation.constraints.Positive;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.validation.annotation.Validated;

import java.time.Duration;

/**
 * Поведение каскада провайдеров при сбоях.
 *
 * <p>Проверка запускается вручную и ревьювер ждёт ответа, поэтому суммарное время важнее полноты
 * перебора: лучше быстро уйти к следующему провайдеру, чем упорно ждать первого.
 *
 * @param maxAttemptsPerProvider  сколько раз пробовать одного провайдера, прежде чем идти дальше
 * @param transientBackoff        пауза после разрыва связи или 5xx, растёт с номером попытки
 * @param maxWaitOnRateLimit      предел ожидания по подсказке {@code retry-after}; дольше —
 *                                выгоднее сходить к следующему провайдеру
 * @param defaultRateLimitCooldown на сколько отставить провайдера, если он упёрся в минутную
 *                                квоту и не сказал, когда возвращаться
 */
@Validated
@ConfigurationProperties(prefix = "app.ai.cascade")
public record AiCascadeProperties(
    @Positive int maxAttemptsPerProvider,
    Duration transientBackoff,
    Duration maxWaitOnRateLimit,
    Duration defaultRateLimitCooldown
) {
}
