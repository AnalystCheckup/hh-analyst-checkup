package ru.hh.school.analyst.mail.listener;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;
import ru.hh.school.analyst.mail.MailService;
import ru.hh.school.analyst.mail.dto.MailMessage;

@Component
public class MailEventListener {
  private static final Logger logger = LoggerFactory.getLogger(MailEventListener.class);
  private final MailService mailService;

  public MailEventListener(MailService mailService) {
    this.mailService = mailService;
  }

  @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
  public void onMailMessage(MailMessage message) {
    mailService.send(message);
    logger.atInfo().addKeyValue("email", message.to()).addKeyValue("subject", message.subject()).log("Email sent");
  }

}
