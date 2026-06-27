package ru.hh.school.analyst.submission.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.ArraySchema;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import ru.hh.school.analyst.candidate.entity.User;
import ru.hh.school.analyst.exception.dto.ErrorResponse;
import ru.hh.school.analyst.submission.dto.OpenTaskAnswerShortResponse;
import ru.hh.school.analyst.submission.entity.AnswerStatus;
import ru.hh.school.analyst.submission.service.OpenTaskAnswerService;

import java.util.List;

@Tag(name="Ответы к открытым заданиям", description = "Получение ответов")
@RestController
@RequestMapping("/api/admin/openTasksAnswers")
public class AdminOpenTaskAnswerController {
  private final OpenTaskAnswerService openTaskAnswerService;

  public AdminOpenTaskAnswerController(OpenTaskAnswerService openTaskAnswerService) {
    this.openTaskAnswerService = openTaskAnswerService;
  }

  @Operation(
      summary = "Получить ответы",
      description = "Можно фильтровать по userId, openTaskId, answerStatus или всем сразу"
  )
  @ApiResponse(
      responseCode = "200",
      description = "Список ответов",
      content = @Content(array = @ArraySchema(schema = @Schema(implementation = OpenTaskAnswerShortResponse.class)))
  )
  @ApiResponse(
      responseCode = "403",
      description = "Нет доступа",
      content = @Content(schema = @Schema(implementation = ErrorResponse.class))
  )
  @ApiResponse(
      responseCode = "404",
      description = "Пользователь или задание не найдены",
      content = @Content(schema = @Schema(implementation = ErrorResponse.class))
  )
  @GetMapping
  public ResponseEntity<List<OpenTaskAnswerShortResponse>> getAnswers(
      @AuthenticationPrincipal User adminUser,
      @Parameter(description = "Идентификатор пользователя") @RequestParam(required = false) Long userId,
      @Parameter(description = "Идентификатор задания") @RequestParam(required = false) Long openTaskId,
      @Parameter(description = "Статус ответа") @RequestParam(required = false) AnswerStatus status
  ) {
    return ResponseEntity.ok(openTaskAnswerService.getAnswers(userId, openTaskId, status));
  }
}
