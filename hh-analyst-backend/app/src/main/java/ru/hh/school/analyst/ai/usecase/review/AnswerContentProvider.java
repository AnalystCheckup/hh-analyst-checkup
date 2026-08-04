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
 * <p>Пока реализации нет, поэтому у интерфейса есть {@link #available()}: сценарий должен уметь
 * отличить «файлов действительно нет» от «читать их пока некому» и сказать проверяющему разные
 * вещи. Когда появится настоящая реализация, метод начнёт возвращать true, а заглушку можно
 * будет удалить, ничего больше не меняя.
 */
public interface AnswerContentProvider {

  /** false — извлечение содержимого недоступно, обращаться к модели бессмысленно. */
  boolean available();

  /** Файлы ответа кандидата, приведённые к тексту. */
  List<ReviewInput.AnswerBlock> blocksFor(OpenTaskAnswer answer);

  /** Материалы, приложенные к самому заданию: исходные данные, с которыми работал кандидат. */
  List<ReviewInput.Attachment> attachmentsFor(OpenTask task);
}
