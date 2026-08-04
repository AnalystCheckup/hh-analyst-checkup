package ru.hh.school.analyst.ai.usecase.review;

import org.springframework.stereotype.Component;
import ru.hh.school.analyst.ai.usecase.review.dto.ReviewInput;
import ru.hh.school.analyst.submission.entity.OpenTaskAnswer;
import ru.hh.school.analyst.task.entity.OpenTask;

import java.util.List;

/**
 * Временная заглушка: чтение файлов из объектного хранилища ещё не реализовано.
 *
 * <p>Существует, чтобы сценарий проверки можно было собрать и выставить наружу до того, как
 * появится извлечение текста. Отвечает честным «содержимое недоступно», а не пустым списком:
 * иначе проверяющий увидел бы «в ответе нет файлов» там, где файлы есть, просто их некому
 * прочитать.
 *
 * <p>Удаляется вместе с появлением настоящей реализации. Подменять её условными аннотациями
 * намеренно не стал: если два бина окажутся в контексте одновременно, приложение упадёт при
 * старте с внятной ошибкой — это заметнее, чем тихо выбранная не та реализация.
 */
@Component
public class UnavailableAnswerContentProvider implements AnswerContentProvider {

  @Override
  public boolean available() {
    return false;
  }

  @Override
  public List<ReviewInput.AnswerBlock> blocksFor(OpenTaskAnswer answer) {
    return List.of();
  }

  @Override
  public List<ReviewInput.Attachment> attachmentsFor(OpenTask task) {
    return List.of();
  }
}
