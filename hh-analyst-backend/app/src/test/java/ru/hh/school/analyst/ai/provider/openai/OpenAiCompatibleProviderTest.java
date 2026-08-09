package ru.hh.school.analyst.ai.provider.openai;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.test.web.client.MockRestServiceServer;
import org.springframework.web.client.RestClient;
import ru.hh.school.analyst.ai.provider.ChatRequest;
import ru.hh.school.analyst.ai.provider.ChatResult;
import ru.hh.school.analyst.ai.provider.ContentBlock;
import ru.hh.school.analyst.ai.provider.ProviderError;
import ru.hh.school.analyst.ai.provider.ProviderLimits;
import tools.jackson.databind.json.JsonMapper;

import java.time.Duration;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.jsonPath;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.requestTo;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withStatus;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withSuccess;

class OpenAiCompatibleProviderTest {

  private static final String SUCCESS_BODY = """
      {
        "choices": [{"message": {"content": "{\\"verdict\\":\\"OK\\"}"}}],
        "usage": {"prompt_tokens": 3200, "completion_tokens": 640}
      }
      """;

  private MockRestServiceServer server;
  private OpenAiCompatibleProvider provider;

  @BeforeEach
  void setUp() {
    RestClient.Builder builder = RestClient.builder().baseUrl("https://api.example.com/v1");
    server = MockRestServiceServer.bindTo(builder).build();
    provider = new OpenAiCompatibleProvider(settings(ProviderSettings.ResponseFormat.JSON_SCHEMA),
        builder.build(), JsonMapper.builder().build());
  }

  @Test
  @DisplayName("Успешный ответ разбирается вместе с расходом токенов")
  void parsesSuccessfulResponse() {
    server.expect(requestTo("https://api.example.com/v1/chat/completions"))
        .andRespond(withSuccess(SUCCESS_BODY, MediaType.APPLICATION_JSON));

    ChatResult result = provider.complete(request());

    assertThat(result).isInstanceOf(ChatResult.Success.class);
    ChatResult.Success success = (ChatResult.Success) result;
    assertThat(success.rawContent()).isEqualTo("{\"verdict\":\"OK\"}");
    assertThat(success.usage().inputTokens()).isEqualTo(3200);
    assertThat(success.usage().outputTokens()).isEqualTo(640);
    server.verify();
  }

  @Test
  @DisplayName("Стабильный префикс идёт в начале, температура нулевая")
  void buildsReproducibleRequest() {
    server.expect(requestTo("https://api.example.com/v1/chat/completions"))
        .andExpect(jsonPath("$.temperature").value(0))
        .andExpect(jsonPath("$.model").value("test-model"))
        .andExpect(jsonPath("$.response_format.type").value("json_schema"))
        .andExpect(jsonPath("$.messages[1].content").value(
            org.hamcrest.Matchers.startsWith("Условие задания")))
        .andRespond(withSuccess(SUCCESS_BODY, MediaType.APPLICATION_JSON));

    provider.complete(request());

    server.verify();
  }

  @Test
  @DisplayName("429 с часовым горизонтом трактуется как исчерпанная суточная квота")
  void reportsDailyQuotaExhaustion() {
    server.expect(requestTo("https://api.example.com/v1/chat/completions"))
        .andRespond(withStatus(HttpStatus.TOO_MANY_REQUESTS)
            .header(RateLimitHeaders.RESET_REQUESTS, "6h30m")
            .body("{\"error\":\"rate limit\"}"));

    ProviderError error = failureOf(provider.complete(request()));

    assertThat(error.kind()).isEqualTo(ProviderError.Kind.RATE_LIMITED);
    assertThat(error.exhaustedForDay()).isTrue();
  }

  @Test
  @DisplayName("429 с коротким ожиданием оставляет провайдера в строю")
  void reportsMinuteRateLimit() {
    server.expect(requestTo("https://api.example.com/v1/chat/completions"))
        .andRespond(withStatus(HttpStatus.TOO_MANY_REQUESTS)
            .header(RateLimitHeaders.RETRY_AFTER, "12")
            .body("{}"));

    ProviderError error = failureOf(provider.complete(request()));

    assertThat(error.exhaustedForDay()).isFalse();
    assertThat(error.retryAfter()).isEqualTo(Duration.ofSeconds(12));
  }

  @Test
  @DisplayName("Отклонённый ключ не путается с временным сбоем")
  void reportsAuthError() {
    server.expect(requestTo("https://api.example.com/v1/chat/completions"))
        .andRespond(withStatus(HttpStatus.UNAUTHORIZED).body("{\"error\":\"invalid api key\"}"));

    assertThat(failureOf(provider.complete(request())).kind())
        .isEqualTo(ProviderError.Kind.AUTH_ERROR);
  }

  @Test
  @DisplayName("Требование оплаты не считается временным сбоем: ретраить бесполезно")
  void reportsPaymentRequiredAsFinal() {
    server.expect(requestTo("https://api.example.com/v1/chat/completions"))
        .andRespond(withStatus(HttpStatus.PAYMENT_REQUIRED)
            .body("{\"message\":\"Payment required to access this resource.\"}"));

    assertThat(failureOf(provider.complete(request())).kind())
        .isEqualTo(ProviderError.Kind.AUTH_ERROR);
  }

  @Test
  @DisplayName("Пропавшая из каталога модель — отдельная причина")
  void reportsMissingModel() {
    server.expect(requestTo("https://api.example.com/v1/chat/completions"))
        .andRespond(withStatus(HttpStatus.NOT_FOUND).body("{\"error\":\"model not found\"}"));

    assertThat(failureOf(provider.complete(request())).kind())
        .isEqualTo(ProviderError.Kind.MODEL_UNAVAILABLE);
  }

  @Test
  @DisplayName("Жалоба на длину контекста отличается от прочих ошибок запроса")
  void distinguishesContextOverflowFromBadRequest() {
    server.expect(requestTo("https://api.example.com/v1/chat/completions"))
        .andRespond(withStatus(HttpStatus.BAD_REQUEST)
            .body("{\"error\":{\"message\":\"maximum context length exceeded\"}}"));

    assertThat(failureOf(provider.complete(request())).kind())
        .isEqualTo(ProviderError.Kind.INPUT_TOO_LARGE);
  }

  @Test
  @DisplayName("Ошибка сервера считается временной")
  void reportsServerErrorAsTransient() {
    server.expect(requestTo("https://api.example.com/v1/chat/completions"))
        .andRespond(withStatus(HttpStatus.BAD_GATEWAY).body("upstream down"));

    assertThat(failureOf(provider.complete(request())).kind())
        .isEqualTo(ProviderError.Kind.TRANSIENT);
  }

  @Test
  @DisplayName("Заведомо большой запрос не отправляется вовсе: квота не тратится")
  void failsFastWhenRequestExceedsBudget() {
    ChatRequest huge = new ChatRequest(
        "system",
        "x".repeat(60_000),
        List.of(new ContentBlock("solution.pdf", "y".repeat(10_000), 0, 0)),
        "{}");

    assertThat(failureOf(provider.complete(huge)).kind())
        .isEqualTo(ProviderError.Kind.INPUT_TOO_LARGE);
    server.verify();
  }

  @Test
  @DisplayName("Ответ без содержимого не выдаётся за успех")
  void treatsEmptyContentAsMalformed() {
    server.expect(requestTo("https://api.example.com/v1/chat/completions"))
        .andRespond(withSuccess("{\"choices\":[]}", MediaType.APPLICATION_JSON));

    assertThat(failureOf(provider.complete(request())).kind())
        .isEqualTo(ProviderError.Kind.MALFORMED);
  }

  private ProviderError failureOf(ChatResult result) {
    assertThat(result).isInstanceOf(ChatResult.Failure.class);
    return ((ChatResult.Failure) result).error();
  }

  private ProviderSettings settings(ProviderSettings.ResponseFormat format) {
    return new ProviderSettings(
        "test", "https://api.example.com/v1", "secret", "test-model",
        new ProviderLimits(8000, 1000), format);
  }

  private ChatRequest request() {
    return new ChatRequest(
        "Ты проверяешь ответы кандидатов.",
        "Условие задания\n\nСхема оценивания (максимум 10 баллов):\n1. Корректность",
        List.of(new ContentBlock("solution.pdf", "текст ответа кандидата", 0, 0)),
        "{\"type\":\"object\"}");
  }
}
