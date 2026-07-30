package ru.hh.school.analyst.candidate.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import ru.hh.school.analyst.candidate.entity.Role;
import ru.hh.school.analyst.candidate.entity.Status;
import ru.hh.school.analyst.candidate.entity.User;

@Schema(description = "Информация об администраторе")
public record AdminResponse(

    @Schema(description = "Id администратора", example = "12345")
    Long userId,

    @Schema(description = "Email администратора", example = "admin@example.com")
    String email,

    @Schema(description = "Имя администратора", example = "Иван")
    String firstName,

    @Schema(description = "Фамилия администратора", example = "Иванов")
    String lastName,

    @Schema(description = "Роль администратора", example = "ADMIN")
    Role role,

    @Schema(description = "Статус администратора", example = "COMPLETED")
    Status status,

    @Schema(description = "Требуется ли сменить пароль при следующем входе", example = "false")
    boolean passwordChangeRequired
) {
  public static AdminResponse from(User user) {
    return new AdminResponse(
        user.getId(),
        user.getEmail(),
        user.getFirstName(),
        user.getLastName(),
        user.getRole(),
        user.getStatus(),
        user.isPasswordChangeRequired()
    );
  }
}
