package ru.hh.school.analyst.ai.usecase.review.content;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;
import ru.hh.school.analyst.ai.usecase.review.AnswerContentProvider;
import ru.hh.school.analyst.ai.usecase.review.dto.BlockKind;
import ru.hh.school.analyst.ai.usecase.review.dto.ReviewInput;
import ru.hh.school.analyst.storage.entity.File;
import ru.hh.school.analyst.storage.entity.FileEntityType;
import ru.hh.school.analyst.storage.service.FileService;
import ru.hh.school.analyst.storage.service.FileTextExtractor;
import ru.hh.school.analyst.submission.entity.OpenTaskAnswer;
import ru.hh.school.analyst.task.entity.OpenTask;

import java.util.List;
import java.util.Locale;

/**
 * Достаёт содержимое ответов через хранилище файлов.
 *
 * <p>Единственное место, где встречаются две зоны ответственности: извлечение текста живёт в
 * {@code storage} и о проверке заданий ничего не знает, а размётка блоков по важности — забота
 * проверки. Здесь текст получает {@link BlockKind}, от которого зависит, чем жертвовать, если
 * ответ не влезет в бюджет модели.
 */
@Component
public class StorageAnswerContentProvider implements AnswerContentProvider {

  private static final Logger logger = LoggerFactory.getLogger(StorageAnswerContentProvider.class);

  private final FileService fileService;
  private final FileTextExtractor textExtractor;

  public StorageAnswerContentProvider(FileService fileService, FileTextExtractor textExtractor) {
    this.fileService = fileService;
    this.textExtractor = textExtractor;
  }

  @Override
  public List<ReviewInput.AnswerBlock> blocksFor(OpenTaskAnswer answer) {
    return fileService.getFiles(FileEntityType.SUBMISSION, answer.getId()).stream()
        .map(this::toBlock)
        .toList();
  }

  @Override
  public List<ReviewInput.Attachment> attachmentsFor(OpenTask task) {
    return fileService.getFiles(FileEntityType.TASK, task.getId()).stream()
        .map(file -> new ReviewInput.Attachment(
            file.getOriginalName(), kindOf(file.getOriginalName()), extract(file)))
        .filter(attachment -> !attachment.text().isBlank())
        .toList();
  }

  /**
   * Нечитаемый файл не выбрасывается, а помечается {@code extractionOk = false}: входной гейт
   * должен отличить «ответ без файлов» от «файлы есть, но не открылись» — проверяющему это
   * говорит разные вещи.
   */
  private ReviewInput.AnswerBlock toBlock(File file) {
    String text = extract(file);
    return new ReviewInput.AnswerBlock(
        file.getOriginalName(), kindOf(file.getOriginalName()), text, !text.isBlank());
  }

  private String extract(File file) {
    try {
      return textExtractor.extractText(file);
    } catch (RuntimeException e) {
      // Битый файл не должен ронять проверку остальных: помечаем нечитаемым и идём дальше.
      logger.atWarn()
          .addKeyValue("file", file.getOriginalName())
          .addKeyValue("storageKey", file.getStorageKey())
          .setCause(e)
          .log("ai.review.content.extraction_failed");
      return "";
    }
  }

  /**
   * Тип содержимого по расширению. От него зависит и способ нормализации, и очерёдность
   * вытеснения при нехватке бюджета: таблицы режутся первыми, проза не режется никогда.
   */
  private BlockKind kindOf(String originalName) {
    String extension = originalName == null || !originalName.contains(".")
        ? ""
        : originalName.substring(originalName.lastIndexOf('.') + 1).toLowerCase(Locale.ROOT);

    return switch (extension) {
      case "py", "sql" -> BlockKind.CODE;
      case "ipynb" -> BlockKind.NOTEBOOK;
      case "csv", "xlsx" -> BlockKind.TABULAR;
      // pdf, md, txt и всё неизвестное считаем прозой: её не вытесняют, и для содержательной
      // части ответа это безопаснее, чем случайно отдать её под нож.
      default -> BlockKind.PROSE;
    };
  }
}
