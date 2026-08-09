package ru.hh.school.analyst.ai.gate;

import org.springframework.stereotype.Component;
import tools.jackson.core.JacksonException;
import tools.jackson.databind.ObjectMapper;

import java.util.List;
import java.util.Optional;
import java.util.regex.Pattern;

/**
 * Выходной гейт: разбирает сырой ответ модели в ожидаемый тип и прогоняет семантические проверки.
 *
 * <p>Отклонённый ответ — не аварийная ситуация, а штатный сигнал каскаду. Именно поэтому фейловер
 * строится на вердикте гейта, а не на HTTP-коде: провайдер может ответить 200 и при этом вернуть
 * текст вместо JSON или выдуманную цитату.
 */
@Component
public class ResponseGate {

  public static final String MALFORMED_JSON = "MALFORMED_JSON";
  public static final String SEMANTIC_REJECTED = "SEMANTIC_REJECTED";

  /** Модели регулярно оборачивают JSON в ограждённый блок, хотя их об этом не просили. */
  private static final Pattern CODE_FENCE_WRAPPER =
      Pattern.compile("(?s)^\\s*```(?:json)?\\s*(.*?)\\s*```\\s*$");

  private final ObjectMapper objectMapper;

  public ResponseGate(ObjectMapper objectMapper) {
    this.objectMapper = objectMapper;
  }

  public <T> GateOutcome<T> validate(String rawContent, Class<T> type, List<SemanticValidator<T>> validators) {
    if (rawContent == null || rawContent.isBlank()) {
      return GateOutcome.rejected(MALFORMED_JSON, "Empty response");
    }

    T parsed;
    try {
      parsed = objectMapper.readValue(unwrap(rawContent), type);
    } catch (JacksonException e) {
      return GateOutcome.rejected(MALFORMED_JSON, e.getOriginalMessage());
    }

    for (SemanticValidator<T> validator : validators) {
      Optional<String> objection = validator.check(parsed);
      if (objection.isPresent()) {
        return GateOutcome.rejected(SEMANTIC_REJECTED, objection.get());
      }
    }

    return GateOutcome.accepted(parsed);
  }

  private String unwrap(String rawContent) {
    var matcher = CODE_FENCE_WRAPPER.matcher(rawContent);
    return matcher.matches() ? matcher.group(1) : rawContent.strip();
  }
}
