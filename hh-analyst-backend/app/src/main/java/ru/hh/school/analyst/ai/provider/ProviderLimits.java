package ru.hh.school.analyst.ai.provider;

/**
 * Бюджет одного обращения к провайдеру.
 *
 * <p>Бюджеты различаются между провайдерами в разы, поэтому урезание входа происходит здесь,
 * а не во входном гейте: иначе пришлось бы резать по самому тесному провайдеру каскада.
 *
 * @param inputTokenBudget сколько токенов провайдер готов принять во входе; заведомо меньше
 *                         лимита TPM, потому что в тот же лимит попадает и ответ модели
 */
public record ProviderLimits(int inputTokenBudget, int maxOutputTokens) {

  public ProviderLimits {
    if (inputTokenBudget <= 0 || maxOutputTokens <= 0) {
      throw new IllegalArgumentException("Token budgets must be positive");
    }
  }
}
