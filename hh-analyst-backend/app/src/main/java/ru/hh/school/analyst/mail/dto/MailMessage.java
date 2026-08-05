package ru.hh.school.analyst.mail.dto;

public record MailMessage(
        String to,
        String subject,
        String text
) {
}
