package ru.hh.school.analyst.candidate.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import ru.hh.school.analyst.candidate.dto.UserResponse;
import ru.hh.school.analyst.candidate.dto.UpdateProfileRequest;
import ru.hh.school.analyst.candidate.entity.User;
import ru.hh.school.analyst.candidate.service.UserService;
import ru.hh.school.analyst.exception.dto.ErrorResponse;

@RestController
@RequestMapping("/api/profile")
@Tag(name = "Профиль", description = "Управление профилем пользователя")
public class ProfileController {
  private final UserService userService;

  public ProfileController(UserService userService) {
    this.userService = userService;
  }

  @Operation(
      summary = "Заполнить профиль",
      description = "Сохраняет имя, фамилию, необязательное отчество,дату рождения и ВУЗ кандидата. Для администратора также может сохранять пароль"
  )
  @ApiResponses({
      @ApiResponse(responseCode = "200", description = "Профиль успешно заполнен"),
      @ApiResponse(responseCode = "400", description = "Ошибка валидации",
          content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
      @ApiResponse(responseCode = "401", description = "Не аутентифицирован",
          content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
  })
  @PostMapping("/complete")
  public ResponseEntity<Void> completeProfilePagePost(
      @RequestBody @Valid UpdateProfileRequest request,
      @AuthenticationPrincipal User user) {
    userService.updateProfile(user.getEmail(), request.firstName(), request.lastName(), request.middleName(), request.password(), request.birthDate(), request.universityId());
    return ResponseEntity.ok().build();
  }

  @Operation(
      summary = "Обновить профиль",
      description = "Обновляет имя, фамилию и (для администратора) пароль аутентифицированного пользователя."
  )
  @ApiResponses({
      @ApiResponse(responseCode = "200", description = "Профиль успешно обновлён"),
      @ApiResponse(responseCode = "400", description = "Ошибка валидации",
          content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
      @ApiResponse(responseCode = "403", description = "Регистрация кандидата не завершена",
          content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
      @ApiResponse(responseCode = "401", description = "Не аутентифицирован",
          content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
  })
  @PatchMapping("/update")
  public ResponseEntity<Void> updateProfile(
      @RequestBody @Valid UpdateProfileRequest request,
      @AuthenticationPrincipal User user) {
    userService.updateProfile(user.getEmail(), request.firstName(), request.lastName(), request.middleName(), request.password(), request.birthDate(), request.universityId());
    return ResponseEntity.ok().build();
  }

  @Operation(
      summary = "Получить текущего пользователя",
      description = "Возвращает данные текущего авторизованного пользователя. Если сессия активна, возвращается 200 OK; если пользователь не авторизован, возвращается 401."
  )
  @ApiResponses({
      @ApiResponse(responseCode = "200", description = "Текущий пользователь получен"),
      @ApiResponse(responseCode = "401", description = "Не аутентифицирован",
          content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
  })
  @GetMapping
  public ResponseEntity<UserResponse> getCurrentUser(@AuthenticationPrincipal User user) {
    UserResponse response = UserResponse.from(userService.getByIdOrThrow(user.getId()));
    return ResponseEntity.ok(response);
  }
}
