package ru.hh.school.analyst.ai.usecase.review.content;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import ru.hh.school.analyst.ai.usecase.review.dto.BlockKind;
import ru.hh.school.analyst.ai.usecase.review.dto.ReviewInput;
import ru.hh.school.analyst.storage.entity.File;
import ru.hh.school.analyst.storage.entity.FileEntityType;
import ru.hh.school.analyst.storage.exception.FileProcessingException;
import ru.hh.school.analyst.storage.service.FileService;
import ru.hh.school.analyst.storage.service.FileTextExtractor;
import ru.hh.school.analyst.submission.entity.OpenTaskAnswer;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class StorageAnswerContentProviderTest {

  private final FileService fileService = mock(FileService.class);
  private final FileTextExtractor extractor = mock(FileTextExtractor.class);
  private final OpenTaskAnswer answer = mock(OpenTaskAnswer.class);

  private final StorageAnswerContentProvider provider =
      new StorageAnswerContentProvider(fileService, extractor);

  @Test
  @DisplayName("Расширение определяет, чем жертвовать при нехватке бюджета")
  void assignsBlockKindByExtension() {
    givenFiles(file("solution.pdf"), file("query.sql"), file("notebook.ipynb"), file("data.csv"));
    when(extractor.extractText(any())).thenReturn("текст");

    assertThat(provider.blocksFor(answer))
        .extracting(ReviewInput.AnswerBlock::kind)
        .containsExactly(BlockKind.PROSE, BlockKind.CODE, BlockKind.NOTEBOOK, BlockKind.TABULAR);
  }

  @Test
  @DisplayName("Неизвестное расширение считаем прозой: её не вытесняют")
  void treatsUnknownExtensionAsProse() {
    givenFiles(file("answer.rtf"), file("noextension"));
    when(extractor.extractText(any())).thenReturn("текст");

    assertThat(provider.blocksFor(answer))
        .extracting(ReviewInput.AnswerBlock::kind)
        .containsOnly(BlockKind.PROSE);
  }

  @Test
  @DisplayName("Нечитаемый файл помечается, а не выбрасывается: гейт должен отличить его от отсутствия файлов")
  void marksUnreadableFileInsteadOfDropping() {
    givenFiles(file("scan.pdf"));
    when(extractor.extractText(any())).thenReturn("");

    assertThat(provider.blocksFor(answer)).singleElement()
        .satisfies(block -> assertThat(block.extractionOk()).isFalse());
  }

  @Test
  @DisplayName("Сбой на одном файле не роняет разбор остальных")
  void survivesFailureOnSingleFile() {
    File broken = file("broken.pdf");
    File good = file("solution.pdf");
    givenFiles(broken, good);
    when(extractor.extractText(broken)).thenThrow(new FileProcessingException("boom"));
    when(extractor.extractText(good)).thenReturn("текст ответа");

    List<ReviewInput.AnswerBlock> blocks = provider.blocksFor(answer);

    assertThat(blocks).hasSize(2);
    assertThat(blocks.get(0).extractionOk()).isFalse();
    assertThat(blocks.get(1).extractionOk()).isTrue();
  }

  @Test
  @DisplayName("Пустые материалы задания в запрос не идут: они только занимали бы бюджет")
  void skipsEmptyTaskAttachments() {
    when(fileService.getFiles(any(), anyLong())).thenReturn(List.of(file("empty.csv")));
    when(extractor.extractText(any())).thenReturn("   ");

    assertThat(provider.attachmentsFor(mock(ru.hh.school.analyst.task.entity.OpenTask.class))).isEmpty();
  }

  private void givenFiles(File... files) {
    when(answer.getId()).thenReturn(1L);
    when(fileService.getFiles(FileEntityType.SUBMISSION, 1L)).thenReturn(List.of(files));
  }

  private File file(String originalName) {
    return new File(FileEntityType.SUBMISSION, 1L, 1L, "key-" + originalName,
        originalName, "application/octet-stream", 100);
  }
}
