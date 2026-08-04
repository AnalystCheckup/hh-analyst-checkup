package ru.hh.school.analyst.ai.provider;

/**
 * Расход токенов по данным провайдера. Нужен не для биллинга, а чтобы видеть, насколько
 * близко запросы подходят к суточному лимиту, — упираются обычно в токены, а не в число запросов.
 */
public record ChatUsage(int inputTokens, int outputTokens) {

  public int total() {
    return inputTokens + outputTokens;
  }
}
