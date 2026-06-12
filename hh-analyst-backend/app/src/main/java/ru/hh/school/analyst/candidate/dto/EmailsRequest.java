package ru.hh.school.analyst.candidate.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotEmpty;

import java.util.List;

public record EmailsRequest(
        @NotEmpty(message = "Emails list cannot be empty")
        List<@Email(message = "Invalid email format") String> emails
) {
}
