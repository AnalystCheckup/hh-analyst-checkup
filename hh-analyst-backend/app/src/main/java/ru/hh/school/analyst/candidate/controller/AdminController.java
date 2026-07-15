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
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import ru.hh.school.analyst.candidate.dto.CreateAdminRequest;
import ru.hh.school.analyst.candidate.dto.UserShortResponse;
import ru.hh.school.analyst.candidate.service.AdminService;
import ru.hh.school.analyst.exception.dto.ErrorResponse;

@RestController
@RequestMapping("/api/admin/users")
@Tag(name = "Администрирование пользователей", description = "Создание административных пользователей")
public class AdminController {

  private final AdminService adminService;

  public AdminController(AdminService adminService) {
    this.adminService = adminService;
  }

  @Operation(
      summary = "Создать администратора",
      description = """
          Создаёт нового пользователя сразу с ролью ADMIN.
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
}
