package ru.hh.school.analyst.ai.provider.openai;

import ru.hh.school.analyst.ai.provider.ProviderLimits;

/**
 * Настройки одного OpenAI-совместимого провайдера.
 *
 * <p>Groq и Mistral отличаются адресом, моделью и бюджетом — но не протоколом, поэтому
 * реализация у них общая, а различия сводятся к этой записи.
 *
 * @param model          имя модели у провайдера; каталоги меняются, поэтому значение конфигурируется
 * @param responseFormat как просить структурированный ответ — поддержка отличается между
 *                       провайдерами и версиями, и это выясняется только живым запросом
 */
public record ProviderSettings(
    String name,
    String baseUrl,
    String apiKey,
    String model,
    ProviderLimits limits,
    ResponseFormat responseFormat
) {

  public enum ResponseFormat {
    /** Строгая схема: провайдер сам гарантирует структуру ответа. Предпочтительно. */
    JSON_SCHEMA,
    /** Только обещание вернуть валидный JSON — структуру приходится проверять гейтом. */
    JSON_OBJECT,
    /** Провайдер не умеет ни того ни другого: остаётся надеяться на инструкции в промпте. */
    NONE
  }

  public boolean configured() {
    return apiKey != null && !apiKey.isBlank();
  }
}
