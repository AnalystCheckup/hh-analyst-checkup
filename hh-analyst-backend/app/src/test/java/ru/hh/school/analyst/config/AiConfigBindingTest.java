package ru.hh.school.analyst.config;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.boot.autoconfigure.context.ConfigurationPropertiesAutoConfiguration;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.boot.test.context.ConfigDataApplicationContextInitializer;
import org.springframework.boot.test.context.runner.ApplicationContextRunner;
import org.springframework.context.annotation.Configuration;
import ru.hh.school.analyst.ai.provider.openai.ProviderSettings;
import ru.hh.school.analyst.config.properties.AiCascadeProperties;
import ru.hh.school.analyst.config.properties.AiProvidersProperties;
import ru.hh.school.analyst.config.properties.AiReviewProperties;

import static org.assertj.core.api.Assertions.assertThat;

/**
 * Проверяет, что настройки проверки заданий действительно доезжают из ресурсов до объектов.
 *
 * <p>Смысл теста в том, что все эти значения ошибаются молча. Опечатка в имени ключа, забытый
 * {@code spring.config.import} или разъехавшаяся вложенность не ломают сборку и не мешают
 * приложению подняться — они проявятся пустым каскадом и сообщением «сервис недоступен», причём
 * уже в проде.
 */
class AiConfigBindingTest {

  @Configuration
  @EnableConfigurationProperties({AiProvidersProperties.class, AiReviewProperties.class, AiCascadeProperties.class})
  static class Properties {
  }

  private final ApplicationContextRunner runner = new ApplicationContextRunner()
      .withInitializer(new ConfigDataApplicationContextInitializer())
      .withConfiguration(org.springframework.boot.autoconfigure.AutoConfigurations.of(
          ConfigurationPropertiesAutoConfiguration.class))
      .withUserConfiguration(Properties.class);

  @Test
  @DisplayName("Вынесенный ai-config.yml подхватывается импортом из application.yml")
  void loadsImportedConfiguration() {
    runner.run(context -> {
      AiProvidersProperties providers = context.getBean(AiProvidersProperties.class);

      assertThat(providers.providers()).containsKey("groq");
      assertThat(providers.providers().get("groq").models())
          .containsKeys("gpt-oss-120b", "gpt-oss-20b", "llama-70b", "llama-8b");
    });
  }

  @Test
  @DisplayName("Модели gpt-oss объявлены со строгой схемой, llama — нет: так их принимает Groq")
  void bindsResponseFormatsMatchingProviderSupport() {
    runner.run(context -> {
      var models = context.getBean(AiProvidersProperties.class).providers().get("groq").models();

      assertThat(models.get("gpt-oss-120b").responseFormat())
          .isEqualTo(ProviderSettings.ResponseFormat.JSON_SCHEMA);
      assertThat(models.get("llama-70b").responseFormat())
          .isEqualTo(ProviderSettings.ResponseFormat.JSON_OBJECT);
    });
  }

  @Test
  @DisplayName("Бюджет входа ниже лимита площадки: в тот же лимит попадает ответ модели")
  void keepsInputBudgetBelowProviderLimit() {
    runner.run(context -> {
      var models = context.getBean(AiProvidersProperties.class).providers().get("groq").models();

      assertThat(models.get("gpt-oss-120b").inputTokenBudget()
          + models.get("gpt-oss-120b").maxOutputTokens()).isLessThanOrEqualTo(8000);
      assertThat(models.get("llama-70b").inputTokenBudget()
          + models.get("llama-70b").maxOutputTokens()).isLessThanOrEqualTo(12000);
      assertThat(models.get("llama-8b").inputTokenBudget()
          + models.get("llama-8b").maxOutputTokens()).isLessThanOrEqualTo(6000);
    });
  }

  @Test
  @DisplayName("Каскад чередует площадки, а не опрашивает их подряд")
  void interleavesPlatformsByOrder() {
    runner.run(context -> {
      var providers = context.getBean(AiProvidersProperties.class).providers();
      var groq = providers.get("groq").models();
      var mistral = providers.get("mistral").models();

      assertThat(groq.get("gpt-oss-120b").order()).isEqualTo(1);
      assertThat(mistral.get("medium").order()).isEqualTo(2);
      assertThat(groq.get("gpt-oss-20b").order()).isEqualTo(3);
      assertThat(mistral.get("small").order()).isEqualTo(4);
    });
  }

  @Test
  @DisplayName("Все модели Mistral объявлены со строгой схемой: площадка поддерживает её целиком")
  void mistralModelsUseStrictSchema() {
    runner.run(context -> {
      var mistral = context.getBean(AiProvidersProperties.class).providers().get("mistral").models();

      assertThat(mistral.values())
          .allMatch(model -> model.responseFormat() == ProviderSettings.ResponseFormat.JSON_SCHEMA);
      assertThat(mistral.get("medium").inputTokenBudget()
          + mistral.get("medium").maxOutputTokens()).isLessThanOrEqualTo(356_250);
      assertThat(mistral.get("small").inputTokenBudget()
          + mistral.get("small").maxOutputTokens()).isLessThanOrEqualTo(50_000);
    });
  }

  @Test
  @DisplayName("Пороги проверки и настройки каскада тоже переехали без потерь")
  void bindsReviewAndCascadeSettings() {
    runner.run(context -> {
      assertThat(context.getBean(AiReviewProperties.class).minAnswerLength()).isPositive();
      assertThat(context.getBean(AiCascadeProperties.class).maxAttemptsPerProvider()).isPositive();
    });
  }
}
