package ru.hh.school.analyst.candidate.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import ru.hh.school.analyst.candidate.dto.AdminResponse;
import ru.hh.school.analyst.candidate.dto.CreateAdminRequest;
import ru.hh.school.analyst.candidate.dto.UserShortResponse;
import ru.hh.school.analyst.candidate.entity.User;
import ru.hh.school.analyst.candidate.service.AdminService;
import ru.hh.school.analyst.exception.dto.ErrorResponse;

import java.util.List;

@RestController
@RequestMapping("/api/admin/users")
@Tag(name = "Администрирование пользователей", description = "Создание и управление административными пользователями")
public class AdminController {

  private final AdminService adminService;

  public AdminController(AdminService adminService) {
    this.adminService = adminService;
  }

  @Operation(
      summary = "Создать администратора",
      description = """
          Создаёт нового пользователя сразу с ролью ADMIN.
          Пароль генерируется автоматически и отправляется на указанный email.
          При первом входе администратор обязан сменить пароль — до этого доступны
          только просмотр/обновление профиля и выход.
          Если пользователь с указанным email уже существует,
          возвращается 409 Conflict.
          Существующий кандидат не преобразуется в администратора.
          """
  )
  @ApiResponses({
      @ApiResponse(responseCode = "201", description = "Администратор создан"),
      @ApiResponse(responseCode = "400", description = "Ошибка валидации",
          content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
      @ApiResponse(responseCode = "401", description = "Не аутентифицирован",
          content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
      @ApiResponse(responseCode = "403", description = "Недостаточно прав",
          content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
      @ApiResponse(responseCode = "409", description = "Пользователь с таким email уже существует",
          content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
  })
  @PostMapping
  public ResponseEntity<UserShortResponse> createAdmin(@RequestBody @Valid CreateAdminRequest request) {
    UserShortResponse response = adminService.createAdmin(request);
    return ResponseEntity.status(HttpStatus.CREATED).body(response);
  }

  @Operation(
      summary = "Список администраторов",
      description = "Возвращает всех пользователей с ролью ADMIN или SUPER_ADMIN, включая отключённых."
  )
  @ApiResponses({
      @ApiResponse(responseCode = "200", description = "Список администраторов получен"),
      @ApiResponse(responseCode = "401", description = "Не аутентифицирован",
          content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
      @ApiResponse(responseCode = "403", description = "Недостаточно прав",
          content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
  })
  @GetMapping
  public ResponseEntity<List<AdminResponse>> getAdmins() {
    return ResponseEntity.ok(adminService.getAdmins());
  }

  @Operation(
      summary = "Отключить администратора",
      description = """
          Отключает учётную запись администратора (доступ пропадает, данные сохраняются).
          Доступно только супер-администратору.
          Нельзя отключить самого себя или другого супер-администратора.
          """
  )
  @ApiResponses({
      @ApiResponse(responseCode = "200", description = "Администратор отключён",
          content = @Content(schema = @Schema(implementation = AdminResponse.class))),
      @ApiResponse(responseCode = "401", description = "Не аутентифицирован",
          content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
      @ApiResponse(responseCode = "403", description = "Недостаточно прав",
          content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
      @ApiResponse(responseCode = "404", description = "Администратор не найден",
          content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
      @ApiResponse(responseCode = "409", description = "Нарушение бизнес-правила отключения",
          content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
  })
  @PreAuthorize("hasRole('SUPER_ADMIN')")
  @PatchMapping("/{id}/disable")
  public ResponseEntity<AdminResponse> disableAdmin(@PathVariable Long id, @AuthenticationPrincipal User caller) {
    return ResponseEntity.ok(adminService.disableAdmin(id, caller));
  }

  @Operation(
      summary = "Включить администратора",
      description = "Возвращает доступ ранее отключённому администратору. Доступно только супер-администратору."
  )
  @ApiResponses({
      @ApiResponse(responseCode = "200", description = "Администратор включён",
          content = @Content(schema = @Schema(implementation = AdminResponse.class))),
      @ApiResponse(responseCode = "401", description = "Не аутентифицирован",
          content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
      @ApiResponse(responseCode = "403", description = "Недостаточно прав",
          content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
      @ApiResponse(responseCode = "404", description = "Администратор не найден",
          content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
  })
  @PreAuthorize("hasRole('SUPER_ADMIN')")
  @PatchMapping("/{id}/enable")
  public ResponseEntity<AdminResponse> enableAdmin(@PathVariable Long id) {
    return ResponseEntity.ok(adminService.enableAdmin(id));
  }
}
