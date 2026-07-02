package ru.hh.school.analyst.candidate.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import ru.hh.school.analyst.candidate.dto.EmailsRequest;
import ru.hh.school.analyst.candidate.dto.UpdateSelectionResultRequest;
import ru.hh.school.analyst.candidate.service.UserService;
import ru.hh.school.analyst.exception.dto.ErrorResponse;

@RestController
@RequestMapping("/api/users")
@Tag(name = "Администрирование", description = "Управление пользователями и ролями")
public class AdminController {
    private final UserService userService;

    public AdminController(UserService userService) {
        this.userService = userService;
    }

    @Operation(
            summary = "Назначить роль ADMIN",
            description = "Создаёт нового пользователя с ролью ADMIN, либо изменяет роль существующего. Требует роль ADMIN."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Роль успешно назначена"),
            @ApiResponse(responseCode = "400", description = "Ошибка валидации",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
            @ApiResponse(responseCode = "401", description = "Не аутентифицирован",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
            @ApiResponse(responseCode = "403", description = "Недостаточно прав",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
    })
    @PostMapping("/admins")
    public ResponseEntity<Void> makeAdmin(@RequestBody @Valid EmailsRequest request) {
        userService.makeUserAdmin(request.emails());
        return ResponseEntity.ok().build();
    }

    @Operation(summary = "Установить результат прохождения кандидата")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Результат кандидата обновлён"),
        @ApiResponse(responseCode = "400", description = "Некорректный результат или пользователь не является кандидатом",
            content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
        @ApiResponse(responseCode = "401", description = "Не аутентифицирован",
            content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
        @ApiResponse(responseCode = "404", description = "Пользователь не найден",
            content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
        @ApiResponse(responseCode = "403", description = "Недостаточно прав",
            content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
    })
    @PatchMapping("/{userId}/selectionResult")
    public ResponseEntity<Void> updateSelectionResult(
        @PathVariable Long userId,
        @RequestBody @Valid UpdateSelectionResultRequest request
    ) {
        userService.updateSelectionResult(userId, request.selectionResult());
        return ResponseEntity.ok().build();
    }
}
