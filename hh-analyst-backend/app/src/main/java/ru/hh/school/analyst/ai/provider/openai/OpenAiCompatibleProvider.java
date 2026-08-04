package ru.hh.school.analyst.ai.provider.openai;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.MediaType;
import org.springframework.web.client.RestClient;
import ru.hh.school.analyst.ai.provider.BlockFormat;
import ru.hh.school.analyst.ai.provider.BlockTruncator;
import ru.hh.school.analyst.ai.provider.ChatProvider;
import ru.hh.school.analyst.ai.provider.ChatRequest;
import ru.hh.school.analyst.ai.provider.ChatResult;
import ru.hh.school.analyst.ai.provider.ChatUsage;
import ru.hh.school.analyst.ai.provider.ContentBlock;
import ru.hh.school.analyst.ai.provider.ProviderError;
import ru.hh.school.analyst.ai.provider.ProviderLimits;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;
import tools.jackson.databind.node.ArrayNode;
import tools.jackson.databind.node.ObjectNode;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.List;
import java.util.stream.Collectors;

/**
 * Клиент для провайдеров с OpenAI-совместимым API.
 *
 * <p>Groq и Mistral говорят на одном протоколе, поэтому реализация одна, а различия
 * вынесены в {@link ProviderSettings}. Заводить три почти одинаковых класса значило бы трижды
 * поддерживать разбор ошибок — самую тонкую часть, от которой зависит поведение каскада.
 *
 * <p>Класс никогда не выбрасывает исключений наружу по своей воле: любой сбой превращается в
 * {@link ProviderError}, потому что для каскада «провайдер не смог» — штатная ситуация, а не
 * авария.
 */
public class OpenAiCompatibleProvider implements ChatProvider {

  private static final Logger logger = LoggerFactory.getLogger(OpenAiCompatibleProvider.class);

  private static final String COMPLETIONS_PATH = "/chat/completions";
  private static final String SCHEMA_NAME = "review_verdict";

  private final ProviderSettings settings;
  private final RestClient restClient;
  private final ObjectMapper objectMapper;

  public OpenAiCompatibleProvider(ProviderSettings settings, RestClient restClient, ObjectMapper objectMapper) {
    this.settings = settings;
    this.restClient = restClient;
    this.objectMapper = objectMapper;
  }

  @Override
  public String name() {
    return settings.name();
  }

  @Override
  public String modelId() {
    return settings.model();
  }

  @Override
  public ProviderLimits limits() {
    return settings.limits();
  }

  @Override
  public ChatResult complete(ChatRequest request) {
    BlockTruncator.Fit fit = BlockTruncator.fit(request, settings.limits().inputTokenBudget());
    if (!fit.fits()) {
      return new ChatResult.Failure(ProviderError.of(
          ProviderError.Kind.INPUT_TOO_LARGE,
          "Request exceeds %d token budget of %s".formatted(settings.limits().inputTokenBudget(), name())));
    }

    if (!fit.truncatedLabels().isEmpty()) {
      logger.atInfo()
          .addKeyValue("provider", name())
          .addKeyValue("truncated", fit.truncatedLabels())
          .log("ai.provider.blocks.truncated");
    }

    ObjectNode body = buildBody(request, fit.blocks());

    return restClient.post()
        .uri(COMPLETIONS_PATH)
        .header(HttpHeaders.AUTHORIZATION, "Bearer " + settings.apiKey())
        .contentType(MediaType.APPLICATION_JSON)
        .body(body)
        .exchange((httpRequest, response) -> handle(response, fit.truncatedLabels()));
  }

  private ChatResult handle(RestClient.RequestHeadersSpec.ConvertibleClientHttpResponse response,
                            List<String> truncatedLabels) throws IOException {
    HttpStatusCode status = response.getStatusCode();

    if (status.is2xxSuccessful()) {
      return parseSuccess(response, truncatedLabels);
    }

    String errorBody = readBody(response);
    logger.atInfo()
        .addKeyValue("provider", name())
        .addKeyValue("status", status.value())
        .addKeyValue("body", abbreviate(errorBody))
        .log("ai.provider.http_error");

    return new ChatResult.Failure(toError(status, response.getHeaders(), errorBody));
  }

  private ChatResult parseSuccess(RestClient.RequestHeadersSpec.ConvertibleClientHttpResponse response,
                                  List<String> truncatedLabels) throws IOException {
    JsonNode root = objectMapper.readTree(response.getBody());
    String content = root.path("choices").path(0).path("message").path("content").asString();

    if (content == null || content.isBlank()) {
      return new ChatResult.Failure(ProviderError.of(
          ProviderError.Kind.MALFORMED, "Response contains no message content"));
    }

    JsonNode usage = root.path("usage");
    return new ChatResult.Success(
        content,
        new ChatUsage(usage.path("prompt_tokens").asInt(0), usage.path("completion_tokens").asInt(0)),
        truncatedLabels);
  }

  private ProviderError toError(HttpStatusCode status, HttpHeaders headers, String body) {
    int code = status.value();

    if (code == 429) {
      Duration retryAfter = RateLimitHeaders.retryAfter(headers);
      return ProviderError.rateLimited(RateLimitHeaders.scope(headers), retryAfter, abbreviate(body));
    }
    if (code == 401 || code == 403) {
      return ProviderError.of(ProviderError.Kind.AUTH_ERROR, "Rejected credentials: " + abbreviate(body));
    }
    if (code == 402) {
      // Ключ действителен, но у площадки нет оплаченного доступа. Повторять бессмысленно, и это
      // не ошибка запроса: разбираться должен человек, поэтому ставим в один ряд с битым ключом.
      return ProviderError.of(ProviderError.Kind.AUTH_ERROR, "Payment required: " + abbreviate(body));
    }
    if (code == 404) {
      // Модели пропадают из каталогов провайдеров без предупреждения.
      return ProviderError.of(ProviderError.Kind.MODEL_UNAVAILABLE, "Model %s is gone".formatted(settings.model()));
    }
    if (code == 400) {
      return ProviderError.of(mentionsContextLimit(body)
          ? ProviderError.Kind.INPUT_TOO_LARGE
          : ProviderError.Kind.MALFORMED, abbreviate(body));
    }
    if (status.is5xxServerError()) {
      return ProviderError.of(ProviderError.Kind.TRANSIENT, "Server error %d".formatted(code));
    }

    return ProviderError.of(ProviderError.Kind.TRANSIENT, "Unexpected status %d".formatted(code));
  }

  /**
   * Оценка длины у нас приблизительная, так что провайдер вполне может отвергнуть запрос,
   * прошедший нашу проверку. Отличить это от настоящей ошибки запроса важно: в первом случае
   * поможет провайдер с большим бюджетом, во втором — не поможет никто.
   */
  private boolean mentionsContextLimit(String body) {
    String lower = body.toLowerCase();
    return lower.contains("context") || lower.contains("too large") || lower.contains("too many tokens");
  }

  private ObjectNode buildBody(ChatRequest request, List<ContentBlock> blocks) {
    ObjectNode body = objectMapper.createObjectNode();
    body.put("model", settings.model());
    // Оценка должна быть воспроизводимой: один и тот же ответ не должен получать разные вердикты.
    body.put("temperature", 0);
    body.put("max_tokens", settings.limits().maxOutputTokens());

    ArrayNode messages = body.putArray("messages");
    messages.addObject().put("role", "system").put("content", request.systemPrompt());
    messages.addObject().put("role", "user").put("content", userContent(request, blocks));

    applyResponseFormat(body, request.responseSchema());
    return body;
  }

  /**
   * Условие и схема оценивания идут первыми и не меняются между кандидатами — на этом держится
   * кеш префикса, а у части провайдеров кешированные токены не расходуют квоту.
   */
  private String userContent(ChatRequest request, List<ContentBlock> blocks) {
    String rendered = blocks.stream()
        .map(BlockFormat::render)
        .collect(Collectors.joining("\n\n"));

    return request.stablePrefix() + "\n\nОтвет кандидата:\n\n" + rendered;
  }

  private void applyResponseFormat(ObjectNode body, String schema) {
    switch (settings.responseFormat()) {
      case JSON_SCHEMA -> {
        ObjectNode format = body.putObject("response_format");
        format.put("type", "json_schema");
        ObjectNode jsonSchema = format.putObject("json_schema");
        jsonSchema.put("name", SCHEMA_NAME);
        jsonSchema.put("strict", true);
        jsonSchema.set("schema", objectMapper.readTree(schema));
      }
      case JSON_OBJECT -> body.putObject("response_format").put("type", "json_object");
      case NONE -> {
        // Провайдер не поддерживает принудительный формат: рассчитываем на инструкции промпта,
        // а несоответствие поймает выходной гейт.
      }
    }
  }

  private String readBody(RestClient.RequestHeadersSpec.ConvertibleClientHttpResponse response) {
    try {
      return new String(response.getBody().readAllBytes(), StandardCharsets.UTF_8);
    } catch (IOException e) {
      return "<unreadable body>";
    }
  }

  private String abbreviate(String value) {
    if (value == null) {
      return "";
    }
    return value.length() <= 500 ? value : value.substring(0, 500) + "…";
  }
}
