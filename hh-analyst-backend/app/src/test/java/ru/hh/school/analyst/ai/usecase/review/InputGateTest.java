package ru.hh.school.analyst.ai.usecase.review;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import ru.hh.school.analyst.ai.gate.GateOutcome;
import ru.hh.school.analyst.ai.gate.TextNormalizer;
import ru.hh.school.analyst.ai.usecase.review.dto.BlockKind;
import ru.hh.school.analyst.ai.usecase.review.dto.NormalizedReviewInput;
import ru.hh.school.analyst.ai.usecase.review.dto.ReviewInput;
import ru.hh.school.analyst.ai.usecase.review.dto.ReviewRejection;
import ru.hh.school.analyst.config.properties.AiReviewProperties;

import java.time.Instant;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

class InputGateTest {

  private static final String RUBRIC = """
      ## Критерии
      1. Корректность запроса — 4 балла
      2. Обоснование выборки — 3 балла
      3. Выводы по результатам — 3 балла
      """;

  private static final AiReviewProperties PROPERTIES =
      new AiReviewProperties(4000, 0.34, 12, 0.67, 0.33);

  private final InputGate gate = new InputGate(new TextNormalizer(), PROPERTIES);

  @Test
  @DisplayName("Полный ответ принимается, блоки получают приоритеты вытеснения")
  void acceptsCompleteAnswer() {
    GateOutcome<NormalizedReviewInput> outcome = gate.accept(input(
        RUBRIC,
        List.of(block("solution.pdf", BlockKind.PROSE, longText()))));

    assertThat(outcome).isInstanceOf(GateOutcome.Accepted.class);
    NormalizedReviewInput accepted = ((GateOutcome.Accepted<NormalizedReviewInput>) outcome).value();
    assertThat(accepted.blocks()).singleElement()
        .satisfies(block -> assertThat(block.pinned()).isTrue());
    assertThat(accepted.stablePrefix()).contains("Корректность запроса");
  }

  @Test
  @DisplayName("Пустая схема оценивания — судить буквально не по чему")
  void rejectsEmptyRubric() {
    assertThat(rejectionCode(gate.accept(input("   ", List.of(
        block("solution.pdf", BlockKind.PROSE, longText()))))))
        .isEqualTo(ReviewRejection.NO_RUBRIC.code());
  }

  @Test
  @DisplayName("Ответ без файлов не проверяется")
  void rejectsEmptyAnswer() {
    assertThat(rejectionCode(gate.accept(input(RUBRIC, List.of()))))
        .isEqualTo(ReviewRejection.EMPTY_ANSWER.code());
  }

  @Test
  @DisplayName("Нечитаемые файлы отличаются от отсутствующих")
  void rejectsUnreadableFiles() {
    ReviewInput.AnswerBlock unreadable =
        new ReviewInput.AnswerBlock("scan.pdf", BlockKind.PROSE, "", false);

    assertThat(rejectionCode(gate.accept(input(RUBRIC, List.of(unreadable)))))
        .isEqualTo(ReviewRejection.EXTRACTION_FAILED.code());
  }

  @Test
  @DisplayName("Короткий ответ доходит до модели: вердикт нужен и по нему")
  void acceptsVeryShortAnswer() {
    GateOutcome<NormalizedReviewInput> outcome = gate.accept(input(RUBRIC, List.of(
        block("solution.pdf", BlockKind.PROSE, "не"))));

    assertThat(outcome).isInstanceOf(GateOutcome.Accepted.class);
  }

  @Test
  @DisplayName("Задание без условия проверять нельзя")
  void rejectsInvalidTask() {
    ReviewInput broken = new ReviewInput(
        new ReviewInput.Trace(1L, 2L, Instant.now()),
        new ReviewInput.TaskContext("Задание", "", RUBRIC, 10, false, List.of()),
        new ReviewInput.AnswerContext(List.of(block("solution.pdf", BlockKind.PROSE, longText()))));

    assertThat(rejectionCode(gate.accept(broken))).isEqualTo(ReviewRejection.INVALID_TASK.code());
  }

  @Test
  @DisplayName("Код отступов кода переживает нормализацию внутри гейта")
  void keepsCodeIndentation() {
    String code = "def rate(total, ok):\n    if total == 0:\n        return 0\n    return ok / total";
    GateOutcome<NormalizedReviewInput> outcome = gate.accept(input(RUBRIC, List.of(
        block("solution.pdf", BlockKind.PROSE, longText()),
        block("query.py", BlockKind.CODE, code))));

    NormalizedReviewInput accepted = ((GateOutcome.Accepted<NormalizedReviewInput>) outcome).value();
    assertThat(accepted.normalizedAnswerText()).contains("        return 0");
  }

  private String rejectionCode(GateOutcome<NormalizedReviewInput> outcome) {
    return ((GateOutcome.Rejected<NormalizedReviewInput>) outcome).code();
  }

  private ReviewInput input(String rubric, List<ReviewInput.AnswerBlock> blocks) {
    return new ReviewInput(
        new ReviewInput.Trace(1L, 2L, Instant.now()),
        new ReviewInput.TaskContext("Анализ воронки", "Условие задания", rubric, 10, false, List.of()),
        new ReviewInput.AnswerContext(blocks));
  }

  private ReviewInput.AnswerBlock block(String filename, BlockKind kind, String text) {
    return new ReviewInput.AnswerBlock(filename, kind, text, true);
  }

  private String longText() {
    return "Конверсия в регистрацию упала с 12% до 7% после релиза новой формы. "
        + "Основная потеря приходится на шаг подтверждения телефона: до него доходит 80% "
        + "пользователей, а дальше проходит только половина. Предлагаю вернуть вход по почте.";
  }
}
