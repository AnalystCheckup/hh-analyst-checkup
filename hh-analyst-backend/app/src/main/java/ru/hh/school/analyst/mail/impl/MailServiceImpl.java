package ru.hh.school.analyst.mail.impl;

import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.ClassPathResource;
import org.springframework.core.io.Resource;
import org.springframework.mail.MailSendException;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;
import org.springframework.web.util.HtmlUtils;
import ru.hh.school.analyst.mail.MailService;
import ru.hh.school.analyst.mail.dto.MailMessage;
import ru.hh.school.analyst.mail.entity.InvitationType;
import ru.hh.school.analyst.mail.exception.EmailTemplateException;
import ru.hh.school.analyst.mail.exception.MailFormattingException;
import ru.hh.school.analyst.setting.service.SettingService;

import java.io.IOException;
import java.nio.charset.StandardCharsets;

@Service
public class MailServiceImpl implements MailService {
  private static final Logger logger = LoggerFactory.getLogger(MailServiceImpl.class);
  private final JavaMailSender mailSender;
  private final SettingService settingService;
  private final String from;
  private final String appBaseUrl;

  public MailServiceImpl(JavaMailSender mailSender, SettingService settingService,
                         @Value("${spring.mail.username}") String from,
                         @Value("${app.base-url}") String appBaseUrl) {
    this.mailSender = mailSender;
    this.settingService = settingService;
    this.from = from;
    this.appBaseUrl = appBaseUrl;
  }

  @Override
  public void send(MailMessage message) {
    try {
      MimeMessage mime = mailSender.createMimeMessage();
      MimeMessageHelper helper = new MimeMessageHelper(mime, true, "UTF-8");

      helper.setFrom(from);
      helper.setTo(message.to());
      helper.setSubject(message.subject());
      if (message.invitationType() == InvitationType.ADMIN) {
        helper.setText(message.text(), false);
      } else {
        helper.setText(buildInvitationEmailHtml(message.text()), true);
        helper.addInline(
            "logo",
            new ClassPathResource("templates/logo.png")
        );
      }

      mailSender.send(mime);
    } catch (MessagingException e) {
      logger.atError().addKeyValue("email", message.to()).log("Failed to create email message");
      throw new MailFormattingException("Failed to create email message");
    } catch (MailSendException e) {
      logger.atError().addKeyValue("email", message.to()).log("Failed to send email message");
      throw new MailSendException("Email service is temporarily unavailable. Please try again later");
    } catch (IOException e) {
      logger.atError().addKeyValue("email", message.to()).log("Failed to build email message");
      throw new EmailTemplateException("Failed to read email template: " + e);
    }
  }

  private String buildInvitationEmailHtml(String url) throws IOException {
    Resource resource = new ClassPathResource("templates/email.html");

    String html = new String(
        resource.getInputStream().readAllBytes(),
        StandardCharsets.UTF_8
    );

    String invitationText = settingService.getSettings().inviteMessage();
    html = html.replace("{{message_text}}", HtmlUtils.htmlEscape(invitationText))
        .replace("{{invite_url}}", url)
        .replace("{{logo}}", "cid:logo")
        .replace("{{base_url}}", appBaseUrl);

    return html;
  }
}
