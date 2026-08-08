package ru.hh.school.analyst.submission.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import ru.hh.school.analyst.candidate.entity.User;
import ru.hh.school.analyst.exception.dto.ErrorResponse;
import ru.hh.school.analyst.submission.service.TaskAnswerService;

@RestController
@RequestMapping("/api/tasksAnswers")
public class TaskAnswerController {
  private final TaskAnswerService taskAnswerService;

  public TaskAnswerController(TaskAnswerService taskAnswerService) {
    this.taskAnswerService = taskAnswerService;
  }

  @Operation(summary = "Отправить все ответы на проверку")
  @ApiResponse(responseCode = "204", description = "Ответы отправлены на проверку")
  @ApiResponse(responseCode = "400", description = "Ответы уже отправлены",
      content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
  @ApiResponse(responseCode = "403", description = "Нет доступа",
      content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
  @ApiResponse(responseCode = "404", description = "Ответы не найдены",
      content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
  @ApiResponse(responseCode = "409", description = "Нарушение бизнес-правил",
      content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
  @PatchMapping("/submit")
  public ResponseEntity<?> submitAnswers(
      @AuthenticationPrincipal User user
  ) {
    taskAnswerService.submitAnswers(user.getId());
    return ResponseEntity.noContent().build();
  }
}
