package ru.hh.school.analyst.candidate.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Email;

public record UserShortResponse(
    @Schema(description = "Id абитуриента", example = "12345")
    Long userId,

    @Email(message = "Invalid email format")
    @Schema(description = "Email абитуриента", example = "candidate@example.com")
    String email
) {
}
