package ru.hh.school.analyst.ai.usecase.review;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;
import ru.hh.school.analyst.submission.event.OpenTaskAnswersSubmittedEvent;

/**
 * Запускает предварительную проверку сразу после сдачи ответов.
 *
 * <p>Смысл в том, чтобы к моменту, когда администратор откроет работу, вердикт уже был готов —
 * иначе ему пришлось бы ждать модель у экрана.
 *
 * <p>Выполняется в фоне и только после коммита. Оба условия важны: проверка занимает от нескольких
 * секунд до минуты, и кандидат не должен всё это время ждать ответа на кнопку «сдать», а сбой
 * площадок не должен превращаться в неудачную сдачу работы.
 *
 * <p>Неудачи проглатываются намеренно. Проверка вспомогательная: если она не удалась, ответ всё
 * равно сдан, а администратор запустит её сам. Поэтому исключение только пишется в лог — иначе оно
 * ушло бы в никуда, потому что вызывающего кода у фонового потока нет.
 */
@Component
public class AiReviewOnSubmitListener {

  private static final Logger logger = LoggerFactory.getLogger(AiReviewOnSubmitListener.class);

  private final OpenTaskAiReviewFacade facade;

  public AiReviewOnSubmitListener(OpenTaskAiReviewFacade facade) {
    this.facade = facade;
  }

  @Async
  @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
  public void onAnswersSubmitted(OpenTaskAnswersSubmittedEvent event) {
    logger.atInfo()
        .addKeyValue("answers", event.answerIds().size())
        .log("ai.review.autostart.begin");

    for (Long answerId : event.answerIds()) {
      try {
        facade.review(answerId);
      } catch (RuntimeException e) {
        logger.atWarn()
            .addKeyValue("answerId", answerId)
            .addKeyValue("exception", e.getClass().getSimpleName())
            .addKeyValue("message", e.getMessage())
            .log("ai.review.autostart.failed");
      }
    }

    logger.atInfo()
        .addKeyValue("answers", event.answerIds().size())
        .log("ai.review.autostart.done");
  }
}
