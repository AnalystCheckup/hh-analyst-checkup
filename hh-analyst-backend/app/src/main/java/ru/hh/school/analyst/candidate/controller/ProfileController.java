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
import ru.hh.school.analyst.candidate.dto.CurrentUserResponse;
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
            summary = "Редирект после аутентификации",
            description = "Заглушка. Будет заменён на редирект на страницу фронтенда с формой заполнения профиля."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Успешный редирект"),
            @ApiResponse(responseCode = "401", description = "Не аутентифицирован",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
    })
    @GetMapping("/complete")
    public ResponseEntity<String> completeProfilePage() {
        return ResponseEntity.ok("auth success - fill your name here");
    }

    @Operation(
            summary = "Заполнить профиль",
            description = "Сохраняет имя, фамилию и (для администратора) пароль после первого входа по Magic Link."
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
        userService.updateProfile(user.getEmail(), request.firstName(), request.lastName(), request.password());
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
            @ApiResponse(responseCode = "401", description = "Не аутентифицирован",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
    })
    @PatchMapping("/update")
    public ResponseEntity<Void> updateProfile(
            @RequestBody @Valid UpdateProfileRequest request,
            @AuthenticationPrincipal User user) {
        userService.updateProfile(user.getEmail(), request.firstName(), request.lastName(), request.password());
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
  @GetMapping("/me")
  public ResponseEntity<CurrentUserResponse> getCurrentUser(@AuthenticationPrincipal User user) {
    CurrentUserResponse response = new CurrentUserResponse(
        user.getFirstName(),
        user.getLastName(),
        user.getStatus(),
        user.getRole()
    );

    return ResponseEntity.ok(response);
  }
}
