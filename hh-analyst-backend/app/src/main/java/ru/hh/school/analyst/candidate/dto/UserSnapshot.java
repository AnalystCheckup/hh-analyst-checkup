package ru.hh.school.analyst.candidate.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Email;
import ru.hh.school.analyst.candidate.entity.Role;

import java.time.Instant;

public record UserSnapshot(
    @Schema(description = "Id абитуриента", example = "12345")
    Long userId,

    @Email(message = "Invalid email format")
    @Schema(description = "Email абитуриента", example = "candidate@example.com")
    String email,

    @Schema(description = "Роль пользователя", example = "ADMIN")
    Role role,

    @Schema(description = "Время истечения токена", example = "2026-06-19T15:30:45.123Z")
    Instant tokenExpiresAt
) {
}
