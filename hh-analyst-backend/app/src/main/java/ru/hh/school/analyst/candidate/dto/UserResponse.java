package ru.hh.school.analyst.candidate.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import ru.hh.school.analyst.candidate.entity.Role;
import ru.hh.school.analyst.candidate.entity.Status;
import ru.hh.school.analyst.candidate.entity.User;

import java.time.Instant;
import java.time.LocalDate;
import java.time.Period;

@Schema(description = "Информация о текущем авторизованном пользователе")
public record UserResponse(

    @Schema(description = "Имя пользователя", example = "Константин")
    String firstName,

    @Schema(description = "Фамилия пользователя", example = "Циолковский")
    String lastName,

    @Schema(description = "Отчество пользователя. Может отсутствовать", example = "Эдуардович")
    String middleName,

    @Schema(description = "Статус пользователя", example = "COMPLETED")
    Status status,

    @Schema(description = "Роль пользователя", example = "ADMIN")
    Role role,

    @Schema(description = "Дата рождения. Может отсутствовать", example = "2002-04-12")
    LocalDate birthDate,

    @Schema(description = "Возраст кандидата. Может отсутствовать", example = "24")
    Integer age,

    @Schema(description = "Id ВУЗа пользователя. Может отсутствовать", example = "812")
    Long universityId,

    @Schema(description = "Название ВУЗа пользователя. Может отсутствовать", example = "МГУ имени М.В. Ломоносова")
    String universityName,

    @Schema(description = "Время истечения токена", example = "2026-06-19T15:30:45.123Z")
    Instant tokenExpiresAt
) {
    public static UserResponse from(User user, String universityName) {
        return new UserResponse(
            user.getFirstName(),
            user.getLastName(),
            user.getMiddleName(),
            user.getStatus(),
            user.getRole(),
            user.getBirthDate(),
            calculateAge(user.getBirthDate()),
            user.getUniversityId(),
            universityName,
            user.getTokenExpiresAt()
        );
    }

    private static Integer calculateAge(LocalDate birthDate) {
        if (birthDate == null) {
            return null;
        }

        return Period.between(birthDate, LocalDate.now()).getYears();
    }
}
