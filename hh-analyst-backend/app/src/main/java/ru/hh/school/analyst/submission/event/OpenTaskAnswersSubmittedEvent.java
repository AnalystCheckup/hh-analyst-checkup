package ru.hh.school.analyst.submission.event;

import java.util.List;

/**
 * Кандидат сдал ответы на открытые задания.
 *
 * <p>Событие существует, чтобы к сдаче можно было прицепить последующую обработку, не втягивая её
 * в саму сдачу. Подписчики вызываются после коммита: если обработка упадёт, ответы всё равно
 * останутся сданными.
 *
 * @param answerIds идентификаторы сданных ответов
 */
public record OpenTaskAnswersSubmittedEvent(List<Long> answerIds) {

  public OpenTaskAnswersSubmittedEvent {
    answerIds = List.copyOf(answerIds);
  }
}
