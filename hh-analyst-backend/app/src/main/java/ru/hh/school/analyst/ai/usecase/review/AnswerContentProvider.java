package ru.hh.school.analyst.ai.usecase.review;

import ru.hh.school.analyst.ai.usecase.review.dto.ReviewInput;
import ru.hh.school.analyst.submission.entity.OpenTaskAnswer;
import ru.hh.school.analyst.task.entity.OpenTask;

import java.util.List;

/**
 * Источник текстового содержимого файлов.
 *
 * <p>Граница проведена здесь потому, что извлечение текста — отдельная работа со своим набором
 * забот: скачивание из объектного хранилища, разбор PDF, ноутбуков и таблиц. Проверка заданий
 * зависит только от результата, а не от способа его получения.
 *
 * <p>Файл, который не удалось прочитать, не выбрасывается, а возвращается с признаком
 * {@code extractionOk = false}: входной гейт должен отличать «ответ без файлов» от «файлы есть,
 * но не открылись» — проверяющему это говорит разные вещи.
 */
public interface AnswerContentProvider {

  /** Файлы ответа кандидата, приведённые к тексту. */
  List<ReviewInput.AnswerBlock> blocksFor(OpenTaskAnswer answer);

  /** Материалы, приложенные к самому заданию: исходные данные, с которыми работал кандидат. */
  List<ReviewInput.Attachment> attachmentsFor(OpenTask task);
}
