package ru.hh.school.analyst.ai.usecase.review;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.stereotype.Component;
import ru.hh.school.analyst.ai.provider.ChatRequest;
import ru.hh.school.analyst.ai.usecase.review.dto.NormalizedReviewInput;

import java.io.IOException;
import java.io.UncheckedIOException;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.HexFormat;

/**
 * Собирает запрос к модели из результата входного гейта.
 *
 * <p>Системный промпт и схема ответа лежат в ресурсах, а не в коде: их правят чаще, чем логику,
 * и правит обычно не тот, кто пишет Java.
 *
 * <p>Версия промпта считается как хеш его содержимого. Ручную нумерацию рано или поздно забывают
 * обновить, и тогда результаты, полученные по разным инструкциям, оказываются помечены одинаково —
 * а поскольку оценка закрепляется за ответом навсегда, восстановить, по какому промпту она
 * получена, будет уже нельзя.
 */
@Component
public class ReviewPromptFactory {

  private final String systemPrompt;
  private final String responseSchema;
  private final String promptVersion;

  public ReviewPromptFactory(
      @Value("classpath:ai/review-system-prompt.md") Resource systemPromptResource,
      @Value("classpath:ai/review-response-schema.json") Resource responseSchemaResource
  ) {
    this.systemPrompt = read(systemPromptResource);
    this.responseSchema = read(responseSchemaResource);
    this.promptVersion = versionOf(systemPrompt + responseSchema);
  }

  public ChatRequest buildRequest(NormalizedReviewInput input) {
    return new ChatRequest(systemPrompt, input.stablePrefix(), input.blocks(), responseSchema);
  }

  /**
   * Сохраняется рядом с оценкой. Без него нельзя сравнивать вердикты, полученные до и после
   * правки инструкций.
   */
  public String promptVersion() {
    return promptVersion;
  }

  private static String read(Resource resource) {
    try {
      return resource.getContentAsString(StandardCharsets.UTF_8);
    } catch (IOException e) {
      throw new UncheckedIOException("Failed to read prompt resource: " + resource.getFilename(), e);
    }
  }

  private static String versionOf(String content) {
    try {
      byte[] digest = MessageDigest.getInstance("SHA-256").digest(content.getBytes(StandardCharsets.UTF_8));
      return "v" + HexFormat.of().formatHex(digest, 0, 4);
    } catch (NoSuchAlgorithmException e) {
      throw new IllegalStateException("SHA-256 is not available", e);
    }
  }
}
