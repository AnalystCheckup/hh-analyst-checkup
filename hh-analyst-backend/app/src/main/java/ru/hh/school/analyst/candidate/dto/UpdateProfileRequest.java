package ru.hh.school.analyst.candidate.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Past;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

public record UpdateProfileRequest(
        @NotBlank
        String firstName,

        @NotBlank
        String lastName,

        @Size(max = 255, message = "Middle name must not exceed 255 characters")
        String middleName,

        @Size(min = 8, max = 64, message = "Password must be between 8 and 64 characters")
        @Pattern(
                regexp = "^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)[A-Za-z\\d]+$",
                message = "Password must contain at least one uppercase letter, one lowercase letter and one digit"
        )
        String password,

        @Past(message = "Birth date must be in the past")
        LocalDate birthDate,

        @Size(max = 255, message = "University must not exceed 255 characters")
        String university
) {}
