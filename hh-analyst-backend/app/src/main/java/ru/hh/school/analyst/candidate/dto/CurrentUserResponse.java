package ru.hh.school.analyst.candidate.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import ru.hh.school.analyst.candidate.entity.Role;
import ru.hh.school.analyst.candidate.entity.Status;

import java.time.Instant;

@Schema(description = "Информация о текущем авторизованном пользователе")
public record CurrentUserResponse(

    @Schema(description = "Имя пользователя", example = "Константин")
    String firstName,

    @Schema(description = "Фамилия пользователя", example = "Циолковский")
    String lastName,

    @Schema(description = "Статус пользователя", example = "COMPLETED")
    Status status,

    @Schema(description = "Роль пользователя", example = "ADMIN")
    Role role,

    @Schema(description = "Время истечения токена", example = "2026-06-19T15:30:45.123Z")
    Instant tokenExpiresAt
) {
}
