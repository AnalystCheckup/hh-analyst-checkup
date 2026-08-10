package ru.hh.school.analyst.config;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import ru.hh.school.analyst.ai.provider.ChatProvider;
import ru.hh.school.analyst.ai.provider.ChatProviderRegistry;
import ru.hh.school.analyst.ai.provider.openai.ProviderSettings;
import ru.hh.school.analyst.config.properties.AiProvidersProperties;
import tools.jackson.databind.json.JsonMapper;

import java.time.Duration;
import java.util.LinkedHashMap;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;

class AiProvidersConfigTest {

  private final AiProvidersConfig config = new AiProvidersConfig();

  @Test
  @DisplayName("Площадка без ключа выпадает из каскада вместе со всеми своими моделями")
  void skipsPlatformWithoutApiKey() {
    Map<String, AiProvidersProperties.Platform> platforms = new LinkedHashMap<>();
    platforms.put("groq", platform("secret", Map.of("llama-8b", model(1))));
    platforms.put("mistral", platform("", Map.of("gpt-oss", model(2), "glm", model(3))));

    ChatProviderRegistry registry = registryOf(platforms);

    assertThat(registry.ordered()).extracting(ChatProvider::name).containsExactly("groq/llama-8b");
  }

  @Test
  @DisplayName("Порядок сквозной: площадки можно чередовать между собой")
  void ordersAcrossPlatforms() {
    Map<String, AiProvidersProperties.Platform> platforms = new LinkedHashMap<>();
    platforms.put("groq", platform("secret", orderedModels("gpt-oss-120b", 1, "llama-8b", 3)));
    platforms.put("mistral", platform("secret", Map.of("gpt-oss-120b", model(2))));

    ChatProviderRegistry registry = registryOf(platforms);

    assertThat(registry.ordered()).extracting(ChatProvider::name)
        .containsExactly("groq/gpt-oss-120b", "mistral/gpt-oss-120b", "groq/llama-8b");
  }

  @Test
  @DisplayName("Имя провайдера показывает и площадку, и модель: иначе в логах их не различить")
  void namesIncludePlatformAndModel() {
    ChatProviderRegistry registry = registryOf(Map.of(
        "groq", platform("secret", Map.of("gpt-oss-120b", model(1)))));

    assertThat(registry.ordered().getFirst().name()).isEqualTo("groq/gpt-oss-120b");
  }

  @Test
  @DisplayName("Без единого ключа приложение поднимается с пустым каскадом")
  void allowsEmptyCascade() {
    assertThat(registryOf(Map.of("groq", platform("", Map.of("llama-8b", model(1))))).isEmpty()).isTrue();
  }

  @Test
  @DisplayName("Бюджет модели доходит до провайдера")
  void passesModelLimitsThrough() {
    ChatProvider provider = registryOf(Map.of(
        "groq", platform("secret", Map.of("gpt-oss-120b", model(1))))).ordered().getFirst();

    assertThat(provider.limits().inputTokenBudget()).isEqualTo(5000);
    assertThat(provider.limits().maxOutputTokens()).isEqualTo(2000);
  }

  private ChatProviderRegistry registryOf(Map<String, AiProvidersProperties.Platform> platforms) {
    return config.chatProviderRegistry(new AiProvidersProperties(platforms), JsonMapper.builder().build());
  }

  private Map<String, AiProvidersProperties.Model> orderedModels(String first, int firstOrder,
                                                                 String second, int secondOrder) {
    Map<String, AiProvidersProperties.Model> models = new LinkedHashMap<>();
    models.put(first, model(firstOrder));
    models.put(second, model(secondOrder));
    return models;
  }

  private AiProvidersProperties.Platform platform(String apiKey, Map<String, AiProvidersProperties.Model> models) {
    return new AiProvidersProperties.Platform(
        "https://api.groq.com/openai/v1", apiKey, Duration.ofSeconds(5), Duration.ofSeconds(60), models);
  }

  private AiProvidersProperties.Model model(int order) {
    return new AiProvidersProperties.Model(
        "openai/gpt-oss-120b", 5000, 2000, ProviderSettings.ResponseFormat.JSON_SCHEMA, order);
  }
}
