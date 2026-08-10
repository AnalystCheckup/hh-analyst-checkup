package ru.hh.school.analyst.ai.provider;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

/**
 * Подгоняет блоки запроса под бюджет провайдера.
 *
 * <p>Живёт на стороне провайдера намеренно: бюджеты в каскаде различаются в разы, и урезание
 * раньше выбора провайдера означало бы резать по самому тесному из них для всех.
 *
 * <p>Что именно резать первым, решает не этот класс. Он идёт по убыванию {@code evictionPriority}
 * и ничего не знает о содержимом — приоритеты расставил тот, кто понимает смысл блоков. Блоки с
 * приоритетом 0 не трогаются ни при каких условиях: если ответ не помещается даже без них,
 * честнее уйти к провайдеру с большим бюджетом, чем отдать модели половину сочинения и получить
 * уверенный вердикт по обрывку.
 */
public final class BlockTruncator {

  private static final String MARKER = "\n[...фрагмент усечён...]";

  private BlockTruncator() {
  }

  /**
   * @param fits false — не уместилось даже после вытеснения всего, что можно
   */
  public record Fit(List<ContentBlock> blocks, List<String> truncatedLabels, boolean fits) {

    public Fit {
      blocks = List.copyOf(blocks);
      truncatedLabels = List.copyOf(truncatedLabels);
    }
  }

  public static Fit fit(ChatRequest request, int inputTokenBudget) {
    int fixedTokens = TokenEstimator.estimate(request.systemPrompt())
        + TokenEstimator.estimate(request.stablePrefix());

    int available = inputTokenBudget - fixedTokens;
    if (available <= 0) {
      // Условие и схема оценивания сами по себе больше бюджета — резать блоки бессмысленно.
      return new Fit(request.blocks(), List.of(), false);
    }

    List<ContentBlock> blocks = new ArrayList<>(request.blocks());
    int excess = totalTokens(blocks) - available;
    if (excess <= 0) {
      return new Fit(blocks, List.of(), true);
    }

    List<String> truncated = new ArrayList<>();
    for (Integer index : evictionOrder(blocks)) {
      if (excess <= 0) {
        break;
      }
      ContentBlock block = blocks.get(index);
      int freed = shrink(blocks, index, block, excess);
      if (freed > 0) {
        excess -= freed;
        truncated.add(block.label());
      }
    }

    return new Fit(blocks, truncated, excess <= 0);
  }

  /**
   * Индексы вытесняемых блоков от самого расходного к самому ценному. Возвращаются именно
   * индексы: сами блоки должны уйти в запрос в исходном порядке, иначе ответ кандидата
   * перемешается и модель будет судить по бессвязному тексту.
   */
  private static List<Integer> evictionOrder(List<ContentBlock> blocks) {
    List<Integer> order = new ArrayList<>();
    for (int i = 0; i < blocks.size(); i++) {
      if (!blocks.get(i).pinned()) {
        order.add(i);
      }
    }
    order.sort(Comparator.comparingInt((Integer i) -> blocks.get(i).evictionPriority()).reversed());
    return order;
  }

  /** @return сколько токенов удалось освободить на этом блоке */
  private static int shrink(List<ContentBlock> blocks, int index, ContentBlock block, int excessTokens) {
    int before = TokenEstimator.estimate(block.text());
    int removableChars = block.text().length() - block.minRetainedChars();
    if (removableChars <= 0) {
      return 0;
    }

    int wantedChars = Math.min(removableChars, TokenEstimator.charsFor(excessTokens) + MARKER.length());
    String shortened = block.minRetainedChars() == 0 && wantedChars >= block.text().length()
        ? ""
        : block.text().substring(0, block.text().length() - wantedChars) + MARKER;

    blocks.set(index, new ContentBlock(
        block.label(), shortened, block.evictionPriority(), block.minRetainedChars()));

    return before - TokenEstimator.estimate(shortened);
  }

  private static int totalTokens(List<ContentBlock> blocks) {
    return blocks.stream().mapToInt(block -> TokenEstimator.estimate(block.text())).sum();
  }
}
