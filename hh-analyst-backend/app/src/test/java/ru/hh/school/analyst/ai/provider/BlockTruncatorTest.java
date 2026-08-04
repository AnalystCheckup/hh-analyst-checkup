package ru.hh.school.analyst.ai.provider;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

class BlockTruncatorTest {

  @Test
  @DisplayName("Когда всё помещается, запрос не трогают")
  void keepsRequestIntactWhenItFits() {
    ChatRequest request = request(
        block("solution.pdf", 300, 0, 0),
        block("query.sql", 300, 2, 100));

    BlockTruncator.Fit fit = BlockTruncator.fit(request, 1000);

    assertThat(fit.fits()).isTrue();
    assertThat(fit.truncatedLabels()).isEmpty();
    assertThat(fit.blocks()).isEqualTo(request.blocks());
  }

  @Test
  @DisplayName("Первым режется блок с наибольшим приоритетом вытеснения")
  void evictsMostDisposableBlockFirst() {
    ChatRequest request = request(
        block("solution.pdf", 150, 0, 0),
        block("query.sql", 300, 2, 100),
        block("data.csv", 600, 4, 100));

    // Бюджет подобран так, чтобы нехватку покрывало усечение одного самого расходного блока:
    // проверяется именно очерёдность, а не то, что под нож идёт всё подряд.
    BlockTruncator.Fit fit = BlockTruncator.fit(request, 300);

    assertThat(fit.fits()).isTrue();
    assertThat(fit.truncatedLabels()).containsExactly("data.csv");
    assertThat(fit.blocks().get(1).text()).hasSize(300);
  }

  @Test
  @DisplayName("Закреплённый блок не режут: судить по обрывку сочинения хуже, чем не судить")
  void neverTouchesPinnedBlock() {
    ChatRequest request = request(
        block("solution.pdf", 150, 0, 0),
        block("data.csv", 600, 4, 100));

    BlockTruncator.Fit fit = BlockTruncator.fit(request, 200);

    assertThat(fit.blocks().getFirst().text()).hasSize(150);
    assertThat(fit.truncatedLabels()).doesNotContain("solution.pdf");
  }

  @Test
  @DisplayName("Порядок блоков сохраняется, иначе ответ кандидата перемешается")
  void preservesBlockOrder() {
    ChatRequest request = request(
        block("solution.pdf", 150, 0, 0),
        block("data.csv", 600, 4, 100),
        block("query.sql", 300, 2, 100));

    BlockTruncator.Fit fit = BlockTruncator.fit(request, 200);

    assertThat(fit.blocks()).extracting(ContentBlock::label)
        .containsExactly("solution.pdf", "data.csv", "query.sql");
  }

  @Test
  @DisplayName("Урезанный блок помечается маркером: пропажу текста видно и модели, и в логах")
  void marksTruncatedContent() {
    ChatRequest request = request(
        block("solution.pdf", 150, 0, 0),
        block("data.csv", 600, 4, 100));

    BlockTruncator.Fit fit = BlockTruncator.fit(request, 200);

    assertThat(fit.blocks().get(1).text()).contains("усечён");
  }

  @Test
  @DisplayName("Если не помещается даже незакреплённое, провайдер должен отказаться")
  void reportsFailureWhenPinnedContentAloneExceedsBudget() {
    ChatRequest request = request(block("solution.pdf", 3000, 0, 0));

    BlockTruncator.Fit fit = BlockTruncator.fit(request, 200);

    assertThat(fit.fits()).isFalse();
  }

  @Test
  @DisplayName("Условие и схема оценивания больше бюджета — резать блоки бессмысленно")
  void reportsFailureWhenPrefixAloneExceedsBudget() {
    ChatRequest request = new ChatRequest(
        "system",
        "x".repeat(9000),
        List.of(block("solution.pdf", 150, 0, 0)),
        "{}");

    BlockTruncator.Fit fit = BlockTruncator.fit(request, 200);

    assertThat(fit.fits()).isFalse();
    assertThat(fit.truncatedLabels()).isEmpty();
  }

  private ChatRequest request(ContentBlock... blocks) {
    return new ChatRequest("s", "p", List.of(blocks), "{}");
  }

  private ContentBlock block(String label, int length, int priority, int minRetained) {
    return new ContentBlock(label, "x".repeat(length), priority, minRetained);
  }
}
