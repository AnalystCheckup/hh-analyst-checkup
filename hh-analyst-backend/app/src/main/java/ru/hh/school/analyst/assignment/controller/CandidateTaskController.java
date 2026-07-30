package ru.hh.school.analyst.assignment.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import ru.hh.school.analyst.assignment.dto.AllAssignedTasks;
import ru.hh.school.analyst.assignment.dto.AssignmentOpenTaskResponse;
import ru.hh.school.analyst.assignment.dto.AssignmentTestResponse;
import ru.hh.school.analyst.assignment.service.CandidateTaskAssignmentService;
import ru.hh.school.analyst.candidate.entity.User;
import ru.hh.school.analyst.exception.dto.ErrorResponse;

@Tag(name = "Задания кандидата", description = "Просмотр назначенных заданий")
@RestController
@RequestMapping("/api/tasks")
public class CandidateTaskController {

  private final CandidateTaskAssignmentService assignmentService;

  public CandidateTaskController(CandidateTaskAssignmentService assignmentService) {
    this.assignmentService = assignmentService;
  }

  @Operation(
      summary = "Получить список назначенных заданий",
      description = "Возвращает список заданий, назначенных текущему кандидату"
  )
  @ApiResponse(
      responseCode = "200",
      description = "Список назначенных заданий",
      content = @Content(schema = @Schema(implementation = AllAssignedTasks.class))
  )
  @ApiResponse(
      responseCode = "401",
      description = "Не аутентифицирован",
      content = @Content(schema = @Schema(implementation = ErrorResponse.class))
  )
  @ApiResponse(
      responseCode = "403",
      description = "Регистрация кандидата не завершена",
      content = @Content(schema = @Schema(implementation = ErrorResponse.class))
  )
  @GetMapping("/assigned")
  public ResponseEntity<AllAssignedTasks> getAssignedTasks(
      @AuthenticationPrincipal User user
  ) {
    AllAssignedTasks tasks = assignmentService.getAssignedTasks(user);
    return ResponseEntity.ok(tasks);
  }

  @Operation(
      summary = "Получить назначенный тест с вопросами и начать выполнение"
  )
  @ApiResponse(responseCode = "200", description = "Тест получен",
      content = @Content(schema = @Schema(implementation = AssignmentTestResponse.class)))
  @ApiResponse(responseCode = "401", description = "Не аутентифицирован",
      content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
  @ApiResponse(responseCode = "404", description = "Тест не найден",
      content = @Content(schema = @Schema(implementation = ErrorResponse.class))
  )
  @GetMapping("/assigned/test/{testId}")
  public ResponseEntity<AssignmentTestResponse> getAssignedTest(
      @AuthenticationPrincipal User user,
      @PathVariable Long testId
  ) {
    AssignmentTestResponse test = assignmentService.getAssignedTestAndStart(user.getId(), testId);
    return ResponseEntity.ok(test);
  }

  @Operation(
      summary = "Получить назначенное открытое задание по id задания"
  )
  @ApiResponse(
      responseCode = "200",
      content = @Content(schema = @Schema(implementation = AssignmentOpenTaskResponse.class))
  )
  @ApiResponse(
      responseCode = "401",
      description = "Не аутентифицирован",
      content = @Content(schema = @Schema(implementation = ErrorResponse.class))
  )
  @ApiResponse(
      responseCode = "404",
      description = "Не найдена задача",
      content = @Content(schema = @Schema(implementation = ErrorResponse.class))
  )
  @ApiResponse(
      responseCode = "403",
      description = "Регистрация кандидата не завершена",
      content = @Content(schema = @Schema(implementation = ErrorResponse.class))
  )
  @GetMapping("/assigned/openTasks/{openTaskId}")
  public ResponseEntity<AssignmentOpenTaskResponse> getAssignedOpenTaskTask(
      @AuthenticationPrincipal User user,
      @PathVariable Long openTaskId
  ) {
    return ResponseEntity.ok(assignmentService.getAssignedOpenTask(user.getId(), openTaskId));
  }
}
