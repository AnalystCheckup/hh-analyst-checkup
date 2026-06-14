package ru.hh.school.analyst.mail;

import ru.hh.school.analyst.mail.dto.MailMessage;

public interface MailService {
    void send(MailMessage message);
}
