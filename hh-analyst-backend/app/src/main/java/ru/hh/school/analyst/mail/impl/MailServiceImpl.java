package ru.hh.school.analyst.mail.impl;

import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.MailSendException;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;
import ru.hh.school.analyst.mail.MailService;
import ru.hh.school.analyst.mail.dto.MailMessage;
import ru.hh.school.analyst.mail.exception.MailFormattingException;

@Service
public class MailServiceImpl implements MailService {
    private static final Logger logger = LoggerFactory.getLogger(MailServiceImpl.class);
    private final JavaMailSender mailSender;
    private final String from;

    public MailServiceImpl(JavaMailSender mailSender, @Value("${spring.mail.username}") String from) {
        this.mailSender = mailSender;
        this.from = from;
    }

    @Override
    public void send(MailMessage message) {
        try {
            MimeMessage mime = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(mime, true, "UTF-8");

            helper.setFrom(from);
            helper.setTo(message.to());
            helper.setSubject(message.subject());
            helper.setText(generateMessageText(message.url()), false);

            mailSender.send(mime);
        }  catch (MessagingException e) {
            logger.atError().addKeyValue("email", message.to()).log("Failed to create email message");
            throw new MailFormattingException("Failed to create email message");
        } catch (MailSendException e) {
            logger.atError().addKeyValue("email", message.to()).log("Failed to send email message");
            throw new MailSendException("Email service is temporarily unavailable. Please try again later");
        }
    }

    private String generateMessageText(String url) {
        return String.format("""
                Здравствуйте!\n 
                Воспользуйтесь этой ссылкой для доступа к личному кабинету: %s\n 
                Если вы не запрашивали это письмо, пожалуйста, проигнорируйте его!
                """, url);
    }
}
