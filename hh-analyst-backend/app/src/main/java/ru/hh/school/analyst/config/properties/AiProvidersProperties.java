package ru.hh.school.analyst.config.properties;

import org.springframework.boot.context.properties.ConfigurationProperties;
import ru.hh.school.analyst.ai.provider.openai.ProviderSettings;

import java.time.Duration;
import java.util.Map;

/**
 * Описание каскада: площадки и их модели.
 *
 * <p>Два уровня вложенности отражают то, как устроена жизнь: адрес, ключ и таймауты принадлежат
 * площадке, а бюджет, формат ответа и место в очереди — конкретной модели. Плоский список
 * заставлял бы повторять адрес и ключ в каждой записи, а у одного Groq их четыре.
 *
 * <p>Площадка без ключа выпадает из каскада целиком. Так неподключённого провайдера можно
 * описать заранее и включить появлением переменной окружения, не трогая ни код, ни конфигурацию.
 */
@ConfigurationProperties(prefix = "app.ai")
public record AiProvidersProperties(Map<String, Platform> providers) {

  public AiProvidersProperties {
    providers = providers == null ? Map.of() : Map.copyOf(providers);
  }

  /**
   * @param readTimeout модели думают долго, но ревьювер ждёт ответа: держать дольше минуты
   *                    бессмысленно, выгоднее уйти к следующему
   */
  public record Platform(
      String baseUrl,
      String apiKey,
      Duration connectTimeout,
      Duration readTimeout,
      Map<String, Model> models
  ) {

    public Platform {
      models = models == null ? Map.of() : Map.copyOf(models);
    }

    public boolean enabled() {
      return apiKey != null && !apiKey.isBlank();
    }
  }

  /**
   * @param model            имя модели у площадки; каталоги меняются, поэтому конфигурируется
   * @param inputTokenBudget заметно ниже лимита площадки: в тот же лимит попадает ответ модели,
   *                         а наша оценка длины приблизительная
   * @param order            место в общей очереди. Сквозное для всех площадок — это позволяет
   *                         чередовать их, а не опрашивать одну за другой целиком
   */
  public record Model(
      String model,
      int inputTokenBudget,
      int maxOutputTokens,
      ProviderSettings.ResponseFormat responseFormat,
      int order
  ) {
  }
}
