package ru.hh.school.analyst.setting.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import ru.hh.school.analyst.candidate.entity.User;
import ru.hh.school.analyst.exception.dto.ErrorResponse;
import ru.hh.school.analyst.setting.dto.SettingUpdateRequest;
import ru.hh.school.analyst.setting.dto.SettingsSnapshot;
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
      summary = "Получить конфигурацию отбора"
  )
  @ApiResponses({
      @ApiResponse(responseCode = "200", description = "Конфигурация получена"),
      @ApiResponse(responseCode = "401", description = "Не аутентифицирован",
          content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
      @ApiResponse(responseCode = "403", description = "Недостаточно прав",
          content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
      @ApiResponse(responseCode = "409", description = "Дедлайн не установлен",
          content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
  })
  @GetMapping("")
  public ResponseEntity<SettingsSnapshot> getSettings(
      @AuthenticationPrincipal User user
  ) {
    return ResponseEntity.ok(settingService.getSettings());
  }

  @Operation(
      summary = "Обновить конфигурацию отбора",
      description = "Создать или изменить дедлайн, кол-во заданий с кодом, кол-во заданий без кода"
  )
  @ApiResponses({
      @ApiResponse(responseCode = "200", description = "Конфигурация обновлена"),
      @ApiResponse(responseCode = "400", description = "Кол-во заданий не должно быть отрицательным",
          content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
      @ApiResponse(responseCode = "401", description = "Не аутентифицирован",
          content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
      @ApiResponse(responseCode = "403", description = "Недостаточно прав",
          content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
      @ApiResponse(responseCode = "409", description = "Некорректный дедлайн",
          content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
  })
  @PatchMapping("")
  public ResponseEntity<Void> setSettings(
      @AuthenticationPrincipal User user,
      @RequestBody @Valid SettingUpdateRequest request
      ) {
    settingService.updateSettings(request);
    return ResponseEntity.ok().build();
  }

  @Operation(
      summary = "Начать отбор",
      description = "После начала нельзя изменить конфигурацию"
  )
  @ApiResponses({
      @ApiResponse(responseCode = "200", description = "Конфигурация обновлена"),
      @ApiResponse(responseCode = "401", description = "Не аутентифицирован",
          content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
      @ApiResponse(responseCode = "403", description = "Недостаточно прав",
          content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
      @ApiResponse(responseCode = "404", description = "Дедлайн не установлен",
          content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
      @ApiResponse(responseCode = "409", description = "Некорректный дедлайн",
          content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
  })
  @PostMapping("/startSelection")
  public ResponseEntity<Void> startSelection(
      @AuthenticationPrincipal User user
  ) {
    settingService.startSelection();
    return ResponseEntity.ok().build();
  }

  @Operation(
      summary = "Предпросмотр пригласительного письма"
  )
  @ApiResponses({
      @ApiResponse(responseCode = "200", description = "Письмо получено"),
      @ApiResponse(responseCode = "401", description = "Не аутентифицирован",
          content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
      @ApiResponse(responseCode = "403", description = "Недостаточно прав",
          content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
  })
  @GetMapping(value = "/previewInviteEmail", produces = MediaType.TEXT_HTML_VALUE)
  public ResponseEntity<String> preview() {
    return ResponseEntity.ok(settingService.previewInviteEmail());
  }
}
