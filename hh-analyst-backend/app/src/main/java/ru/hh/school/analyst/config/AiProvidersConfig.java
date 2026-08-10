package ru.hh.school.analyst.config;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.web.client.RestClient;
import ru.hh.school.analyst.ai.provider.ChatProvider;
import ru.hh.school.analyst.ai.provider.ChatProviderRegistry;
import ru.hh.school.analyst.ai.provider.ProviderLimits;
import ru.hh.school.analyst.ai.provider.openai.OpenAiCompatibleProvider;
import ru.hh.school.analyst.ai.provider.openai.ProviderSettings;
import ru.hh.school.analyst.config.properties.AiProvidersProperties;
import tools.jackson.databind.ObjectMapper;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Map;

/**
 * Собирает каскад из настроенных площадок и их моделей.
 *
 * <p>Площадки без ключа отбрасываются молча — это штатное состояние для провайдера, который ещё
 * не подключён. А вот пустой каскад целиком заслуживает предупреждения: приложение поднимется и
 * будет исправно отвечать «сервис недоступен», и без записи в логе причина будет неочевидна.
 */
@Configuration
public class AiProvidersConfig {

  private static final Logger logger = LoggerFactory.getLogger(AiProvidersConfig.class);

  @Bean
  public ChatProviderRegistry chatProviderRegistry(AiProvidersProperties properties, ObjectMapper objectMapper) {
    record Candidate(int order, ChatProvider provider) {
    }

    List<Candidate> candidates = new ArrayList<>();

    for (Map.Entry<String, AiProvidersProperties.Platform> platformEntry : properties.providers().entrySet()) {
      AiProvidersProperties.Platform platform = platformEntry.getValue();
      if (!platform.enabled()) {
        continue;
      }

      // Один клиент на площадку: у её моделей общие адрес и таймауты, а держать отдельный пул
      // соединений на каждую модель незачем.
      RestClient restClient = restClient(platform);

      for (Map.Entry<String, AiProvidersProperties.Model> modelEntry : platform.models().entrySet()) {
        String name = platformEntry.getKey() + "/" + modelEntry.getKey();
        candidates.add(new Candidate(
            modelEntry.getValue().order(),
            create(name, platform, modelEntry.getValue(), restClient, objectMapper)));
      }
    }

    List<ChatProvider> providers = candidates.stream()
        .sorted(Comparator.comparingInt(Candidate::order))
        .map(Candidate::provider)
        .toList();

    if (providers.isEmpty()) {
      logger.atWarn().log("ai.providers.none_configured");
    } else {
      logger.atInfo()
          .addKeyValue("providers", providers.stream().map(ChatProvider::name).toList())
          .log("ai.providers.configured");
    }

    return new ChatProviderRegistry(providers);
  }

  private ChatProvider create(
      String name,
      AiProvidersProperties.Platform platform,
      AiProvidersProperties.Model model,
      RestClient restClient,
      ObjectMapper objectMapper
  ) {
    ProviderSettings settings = new ProviderSettings(
        name,
        platform.baseUrl(),
        platform.apiKey(),
        model.model(),
        new ProviderLimits(model.inputTokenBudget(), model.maxOutputTokens()),
        model.responseFormat());

    return new OpenAiCompatibleProvider(settings, restClient, objectMapper);
  }

  private RestClient restClient(AiProvidersProperties.Platform platform) {
    SimpleClientHttpRequestFactory factory = new SimpleClientHttpRequestFactory();
    factory.setConnectTimeout(platform.connectTimeout());
    factory.setReadTimeout(platform.readTimeout());

    return RestClient.builder()
        .baseUrl(platform.baseUrl())
        .requestFactory(factory)
        .build();
  }
}
