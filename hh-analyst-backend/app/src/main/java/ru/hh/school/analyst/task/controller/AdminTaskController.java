package ru.hh.school.analyst.task.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.ArraySchema;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import ru.hh.school.analyst.task.dto.CreateOpenTaskRequest;
import ru.hh.school.analyst.task.dto.TaskDetailsResponse;
import ru.hh.school.analyst.task.dto.TaskShortResponse;
import ru.hh.school.analyst.task.dto.UpdateOpenTaskRequest;
import ru.hh.school.analyst.task.entity.TaskStatus;
import ru.hh.school.analyst.task.exception.ApiErrorResponse;
import ru.hh.school.analyst.task.service.TaskService;

import java.util.List;

@Tag(name = "Admin Tasks", description = "Администрирование открытых заданий")
@RestController
@RequestMapping("/api/admin/tasks")
public class AdminTaskController {

  private final TaskService taskService;

  public AdminTaskController(TaskService taskService) {
    this.taskService = taskService;
  }

  @Operation(summary = "Создать открытое задание")
  @ApiResponse(
      responseCode = "200",
      description = "Задание создано",
      content = @Content(schema = @Schema(implementation = TaskDetailsResponse.class))
  )
  @ApiResponse(
      responseCode = "400",
      description = "Ошибка валидации",
      content = @Content(schema = @Schema(implementation = ApiErrorResponse.class))
  )
  @ApiResponse(
      responseCode = "500",
      description = "Непредвиденная ошибка сервера",
      content = @Content(schema = @Schema(implementation = ApiErrorResponse.class))
  )
  @PostMapping("/open")
  public TaskDetailsResponse createOpenTask(@Valid @RequestBody CreateOpenTaskRequest request) {
    return taskService.createOpenTask(request);
  }

  @Operation(summary = "Получить список заданий")
  @ApiResponse(
      responseCode = "200",
      description = "Список заданий получен",
      content = @Content(array = @ArraySchema(schema = @Schema(implementation = TaskShortResponse.class)))
  )
  @ApiResponse(
      responseCode = "500",
      description = "Непредвиденная ошибка сервера",
      content = @Content(schema = @Schema(implementation = ApiErrorResponse.class))
  )
  @GetMapping
  public List<TaskShortResponse> getTasks(@RequestParam(required = false) TaskStatus status) {
    return taskService.getTasks(status);
  }

  @Operation(summary = "Получить карточку задания")
  @ApiResponse(
      responseCode = "200",
      description = "Карточка задания получена",
      content = @Content(schema = @Schema(implementation = TaskDetailsResponse.class))
  )
  @ApiResponse(
      responseCode = "404",
      description = "Задание не найдено",
      content = @Content(schema = @Schema(implementation = ApiErrorResponse.class))
  )
  @ApiResponse(
      responseCode = "500",
      description = "Непредвиденная ошибка сервера",
      content = @Content(schema = @Schema(implementation = ApiErrorResponse.class))
  )
  @GetMapping("/{taskId}")
  public TaskDetailsResponse getTaskById(@PathVariable Long taskId) {
    return taskService.getTaskById(taskId);
  }

  @Operation(summary = "Редактировать открытое задание")
  @ApiResponse(
      responseCode = "200",
      description = "Задание отредактировано",
      content = @Content(schema = @Schema(implementation = TaskDetailsResponse.class))
  )
  @ApiResponse(
      responseCode = "400",
      description = "Ошибка валидации",
      content = @Content(schema = @Schema(implementation = ApiErrorResponse.class))
  )
  @ApiResponse(
      responseCode = "404",
      description = "Задание не найдено",
      content = @Content(schema = @Schema(implementation = ApiErrorResponse.class))
  )
  @ApiResponse(
      responseCode = "409",
      description = "Задание нельзя редактировать в текущем статусе",
      content = @Content(schema = @Schema(implementation = ApiErrorResponse.class))
  )
  @ApiResponse(
      responseCode = "500",
      description = "Непредвиденная ошибка сервера",
      content = @Content(schema = @Schema(implementation = ApiErrorResponse.class))
  )
  @PutMapping("/{taskId}")
  public TaskDetailsResponse updateTask(
      @PathVariable Long taskId,
      @Valid @RequestBody UpdateOpenTaskRequest request) {
    return taskService.updateTask(taskId, request);
  }

  @Operation(summary = "Опубликовать задание")
  @ApiResponse(
      responseCode = "200",
      description = "Задание опубликовано",
      content = @Content(schema = @Schema(implementation = TaskDetailsResponse.class))
  )
  @ApiResponse(
      responseCode = "404",
      description = "Задание не найдено",
      content = @Content(schema = @Schema(implementation = ApiErrorResponse.class))
  )
  @ApiResponse(
      responseCode = "409",
      description = "Задание нельзя опубликовать в текущем статусе",
      content = @Content(schema = @Schema(implementation = ApiErrorResponse.class))
  )
  @ApiResponse(
      responseCode = "500",
      description = "Непредвиденная ошибка сервера",
      content = @Content(schema = @Schema(implementation = ApiErrorResponse.class))
  )
  @PostMapping("/{taskId}/publish")
  public TaskDetailsResponse publishTask(@PathVariable Long taskId) {
    return taskService.publishTask(taskId);
  }

  @Operation(summary = "Архивировать задание")
  @ApiResponse(
      responseCode = "200",
      description = "Задание архивировано",
      content = @Content(schema = @Schema(implementation = TaskDetailsResponse.class))
  )
  @ApiResponse(
      responseCode = "404",
      description = "Задание не найдено",
      content = @Content(schema = @Schema(implementation = ApiErrorResponse.class))
  )
  @ApiResponse(
      responseCode = "409",
      description = "Задание нельзя архивировать в текущем статусе",
      content = @Content(schema = @Schema(implementation = ApiErrorResponse.class))
  )
  @ApiResponse(
      responseCode = "500",
      description = "Непредвиденная ошибка сервера",
      content = @Content(schema = @Schema(implementation = ApiErrorResponse.class))
  )
  @PostMapping("/{taskId}/archive")
  public TaskDetailsResponse archiveTask(@PathVariable Long taskId) {
    return taskService.archiveTask(taskId);
  }
}