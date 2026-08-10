package ru.hh.school.analyst.mail.dto;

import ru.hh.school.analyst.mail.entity.InvitationType;

public record MailMessage(
        String to,
        String subject,
        String text,
        InvitationType invitationType
) {
}
