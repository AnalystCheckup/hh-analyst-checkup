package ru.hh.school.analyst.setting.controller;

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
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.PostMapping;
import ru.hh.school.analyst.candidate.entity.User;
import ru.hh.school.analyst.exception.dto.ErrorResponse;
import ru.hh.school.analyst.setting.dto.DeadlineResponse;
import ru.hh.school.analyst.setting.dto.SetDeadlineRequest;
import ru.hh.school.analyst.setting.service.SettingService;

@RestController
@Tag(name = "Конфигурация", description = "Управление общими настройками")
@RequestMapping("api/settings")
public class SettingController {
  private final SettingService settingService;

  public SettingController(SettingService settingService) {
    this.settingService = settingService;
  }

  @Operation(
      summary = "Получить дедлайн"
  )
  @ApiResponses({
      @ApiResponse(responseCode = "200", description = "Дедлайн получен"),
      @ApiResponse(responseCode = "401", description = "Не аутентифицирован",
          content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
      @ApiResponse(responseCode = "403", description = "Недостаточно прав",
          content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
      @ApiResponse(responseCode = "409", description = "Дедлайн не установлен",
          content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
  })
  @GetMapping("/deadline")
  public ResponseEntity<DeadlineResponse> getDeadline(
      @AuthenticationPrincipal User user
  ) {
    DeadlineResponse response = settingService.getDeadline();
    return ResponseEntity.ok(response);
  }

  @Operation(
      summary = "Установить дедлайн",
      description = "Создать или изменить дедлайн"
  )
  @ApiResponses({
      @ApiResponse(responseCode = "200", description = "Дедлайн установлен"),
      @ApiResponse(responseCode = "401", description = "Не аутентифицирован",
          content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
      @ApiResponse(responseCode = "403", description = "Недостаточно прав",
          content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
      @ApiResponse(responseCode = "409", description = "Некорректный дедлайн",
          content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
  })
  @PostMapping("/deadline")
  public ResponseEntity<Void> setDeadline(
      @AuthenticationPrincipal User user,
      @RequestBody @Valid SetDeadlineRequest request
      ) {
    settingService.setDeadline(request.deadline());
    return ResponseEntity.ok().build();
  }
}
