package ru.hh.school.analyst.ai.usecase.review;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;
import ru.hh.school.analyst.ai.gate.GateOutcome;
import ru.hh.school.analyst.ai.gate.TextNormalizer;
import ru.hh.school.analyst.ai.provider.BlockFormat;
import ru.hh.school.analyst.ai.provider.ContentBlock;
import ru.hh.school.analyst.ai.usecase.review.dto.BlockKind;
import ru.hh.school.analyst.ai.usecase.review.dto.NormalizedReviewInput;
import ru.hh.school.analyst.ai.usecase.review.dto.ReviewInput;
import ru.hh.school.analyst.ai.usecase.review.dto.ReviewRejection;
import ru.hh.school.analyst.config.properties.AiReviewProperties;

import java.util.ArrayList;
import java.util.List;

/**
 * Входной гейт: проверяет состав данных и приводит их к виду, пригодному для любого провайдера.
 *
 * <p>Отказывает только когда судить физически нечем: нет схемы оценивания, нет файлов или из них
 * не удалось извлечь ни строчки. Порогов на длину нет намеренно — по решению команды короткий
 * ответ модель тоже должна оценить, а не получить отказ вместо вердикта.
 *
 * <p>Чего гейт намеренно не делает — не урезает текст под лимит. Бюджеты провайдеров каскада
 * различаются в разы, и резать здесь означало бы резать по самому тесному из них для всех.
 * Усечение живёт в модуле провайдера, который знает свой бюджет; гейт лишь расставляет блокам
 * приоритеты вытеснения.
 *
 * <p>Длины схемы оценивания и ответа пишутся в лог всегда. Отсекать по ним мы не отсекаем, но
 * распределение пригодится: по нему будет видно, с какими работами модель справляется, а с какими
 * нет.
 */
@Component
public class InputGate {

  private static final Logger logger = LoggerFactory.getLogger(InputGate.class);

  private static final String TRUNCATION_MARKER = "\n[...материал усечён...]";

  private final TextNormalizer normalizer;
  private final AiReviewProperties properties;

  public InputGate(TextNormalizer normalizer, AiReviewProperties properties) {
    this.normalizer = normalizer;
    this.properties = properties;
  }

  public GateOutcome<NormalizedReviewInput> accept(ReviewInput input) {
    ReviewInput.TaskContext task = input.task();
    Long answerId = input.trace().answerId();

    if (task.conditionText() == null || task.conditionText().isBlank() || task.maxScore() <= 0) {
      return reject(answerId, ReviewRejection.INVALID_TASK, "Task has no condition or non-positive max score");
    }

    String rubric = normalizer.normalizeMarkup(task.markingScheme());
    logger.atInfo()
        .addKeyValue("answerId", answerId)
        .addKeyValue("rubricLength", rubric.length())
        .log("ai.review.input.rubric.measured");

    if (rubric.isEmpty()) {
      // Единственный оставшийся отказ по схеме: судить буквально не по чему.
      return reject(answerId, ReviewRejection.NO_RUBRIC, "Marking scheme is empty");
    }

    List<ReviewInput.AnswerBlock> submitted = input.answer().blocks();
    if (submitted.isEmpty()) {
      return reject(answerId, ReviewRejection.EMPTY_ANSWER, "Answer contains no files");
    }

    List<ReviewInput.AnswerBlock> readable = submitted.stream()
        .filter(ReviewInput.AnswerBlock::extractionOk)
        .filter(block -> block.text() != null && !block.text().isBlank())
        .toList();

    if (readable.isEmpty()) {
      return reject(answerId, ReviewRejection.EXTRACTION_FAILED, "No file content could be extracted");
    }

    List<ContentBlock> blocks = toContentBlocks(readable);
    String answerText = blocks.stream()
        .map(ContentBlock::text)
        .reduce((left, right) -> left + "\n\n" + right)
        .orElse("");

    // Длина пишется в лог, но ответ не отсекается: короткий ответ модель тоже должна оценить —
    // по решению команды вердикт нужен всегда, а не только для работ приличного объёма.
    logger.atInfo()
        .addKeyValue("answerId", answerId)
        .addKeyValue("answerLength", answerText.length())
        .addKeyValue("blocks", blocks.size())
        .addKeyValue("filesDropped", submitted.size() - readable.size())
        .log("ai.review.input.answer.measured");

    String stablePrefix = buildStablePrefix(task, rubric);
    logger.atInfo()
        .addKeyValue("answerId", answerId)
        .addKeyValue("prefixLength", stablePrefix.length())
        .log("ai.review.input.accepted");

    return GateOutcome.accepted(new NormalizedReviewInput(
        input.trace(),
        stablePrefix,
        blocks,
        task.maxScore(),
        answerText
    ));
  }

  private GateOutcome<NormalizedReviewInput> reject(Long answerId, ReviewRejection rejection, String detail) {
    logger.atInfo()
        .addKeyValue("answerId", answerId)
        .addKeyValue("code", rejection.code())
        .log("ai.review.input.rejected");

    return GateOutcome.rejected(rejection.code(), detail);
  }

  private List<ContentBlock> toContentBlocks(List<ReviewInput.AnswerBlock> readable) {
    List<ContentBlock> blocks = new ArrayList<>(readable.size());

    for (ReviewInput.AnswerBlock block : readable) {
      BlockKind kind = block.kind();
      blocks.add(new ContentBlock(
          BlockFormat.sanitizeLabel(block.filename()),
          normalize(block.text(), kind),
          kind.evictionPriority(),
          kind.minRetainedChars()
      ));
    }

    return List.copyOf(blocks);
  }

  private String buildStablePrefix(ReviewInput.TaskContext task, String normalizedRubric) {
    StringBuilder prefix = new StringBuilder()
        .append("Задание: ").append(normalizer.normalizeMarkup(task.title())).append("\n\n")
        .append("Условие:\n").append(normalizer.normalizeMarkup(task.conditionText())).append("\n\n")
        .append("Схема оценивания (максимум ").append(task.maxScore()).append(" баллов):\n")
        .append(normalizedRubric);

    if (!task.attachments().isEmpty()) {
      prefix.append("\n\nМатериалы задания:");
      for (ReviewInput.Attachment attachment : task.attachments()) {
        prefix.append("\n\n### ").append(attachment.filename()).append('\n')
            .append(truncate(normalize(attachment.text(), attachment.kind())));
      }
    }

    return prefix.toString();
  }

  private String normalize(String text, BlockKind kind) {
    return kind.preservesIndentation() ? normalizer.normalizePlain(text) : normalizer.normalizeMarkup(text);
  }

  private String truncate(String text) {
    return text.length() <= properties.maxAttachmentChars()
        ? text
        : text.substring(0, properties.maxAttachmentChars()) + TRUNCATION_MARKER;
  }
}
