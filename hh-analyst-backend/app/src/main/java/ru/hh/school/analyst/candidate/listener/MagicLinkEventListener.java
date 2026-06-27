package ru.hh.school.analyst.candidate.listener;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;
import ru.hh.school.analyst.mail.MailService;
import ru.hh.school.analyst.mail.dto.MailMessage;

@Component
public class MagicLinkEventListener {
  private static final Logger logger = LoggerFactory.getLogger(MagicLinkEventListener.class);
  private final MailService mailService;

  public MagicLinkEventListener(MailService mailService) {
    this.mailService = mailService;
  }

  @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
  public void onMagicLink(MailMessage message) {
    mailService.send(message);
    logger.atInfo().addKeyValue("email", message.to()).log("Magic link sent");
  }

}
