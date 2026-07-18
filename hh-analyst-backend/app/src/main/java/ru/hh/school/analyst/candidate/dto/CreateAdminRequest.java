package ru.hh.school.analyst.candidate.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CreateAdminRequest(

    @Schema(description = "Email администратора", example = "admin@example.com")
    @NotBlank(message = "Email is required")
    @Email(message = "Email must be valid")
    @Size(max = 255, message = "Email must not exceed 255 characters")
    String email,

    @Schema(description = "Имя администратора", example = "Иван")
    @NotBlank(message = "First name is required")
    @Size(max = 255, message = "First name must not exceed 255 characters")
    String firstName,

    @Schema(description = "Фамилия администратора", example = "Иванов")
    @NotBlank(message = "Last name is required")
    @Size(max = 255, message = "Last name must not exceed 255 characters")
    String lastName,

    @Schema(description = "Пароль администратора", example = "StrongPassword123")
    @NotBlank(message = "Password is required")
    @Size(min = 8, max = 64, message = "Password must contain from 8 to 64 characters")
    String password
) {
}
