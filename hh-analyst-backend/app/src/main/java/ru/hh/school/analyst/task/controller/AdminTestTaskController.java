package ru.hh.school.analyst.task.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import ru.hh.school.analyst.candidate.entity.User;
import ru.hh.school.analyst.exception.dto.ErrorResponse;
import ru.hh.school.analyst.task.dto.testTask.TestTaskListResponse;
import ru.hh.school.analyst.task.dto.testTask.TestTaskRequest;
import ru.hh.school.analyst.task.dto.testTask.TestTaskResponse;
import ru.hh.school.analyst.task.entity.TaskStatus;
import ru.hh.school.analyst.task.service.TestTaskService;

@Validated
@Tag(name = "Admin Test Tasks", description = "Администрирование тестовых заданий")
@RestController
@RequestMapping("/api/admin/testTasks")
public class AdminTestTaskController {
  private final TestTaskService testTaskService;

  public AdminTestTaskController(TestTaskService testTaskService) {
    this.testTaskService = testTaskService;
  }

  @Operation(summary = "Создать тестовое задание")
  @ApiResponse(responseCode = "201", description = "Тестовое задание создано",
      content = @Content(schema = @Schema(implementation = TestTaskResponse.class)))
  @ApiResponse(responseCode = "400", description = "Score не меньше 1",
      content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
  @ApiResponse(responseCode = "401", description = "Не аутентифицирован",
      content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
  @ApiResponse(responseCode = "403", description = "Недостаточно прав",
      content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
  @ApiResponse(responseCode = "409", description = "Тестовое задание нарушает бизнес-правила",
      content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
  @ResponseStatus(HttpStatus.CREATED)
  @PostMapping
  public TestTaskResponse createTestTask(
      @AuthenticationPrincipal User user,
      @Valid @RequestBody TestTaskRequest testTaskRequest
  ) {
    return testTaskService.createTestTask(testTaskRequest);
  }

  @Operation(
      summary = "Получить список тестовых заданий",
      description = """
          Возвращает тестовые задания с возможностью фильтрации по названию,
          статусу, максимальному баллу и наличию нескольких вариантов ответа.
          По умолчанию задания сортируются по дате создания от новых к старым
          """
  )
  @ApiResponse(responseCode = "200", description = "Список тестовых заданий получен",
      content = @Content(schema = @Schema(implementation = TestTaskListResponse.class)))
  @ApiResponse(responseCode = "401", description = "Не аутентифицирован",
      content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
  @ApiResponse(responseCode = "403", description = "Недостаточно прав",
      content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
  @ResponseStatus(HttpStatus.OK)
  @GetMapping
  public TestTaskListResponse getAllTestTasks(
      @AuthenticationPrincipal User user,

      @RequestParam(required = false)
      @Parameter(description = "Часть названия задания, поиск без учёта регистра")
      String title,

      @RequestParam(required = false)
      @Parameter(description = "Статус задания")
      TaskStatus status,

      @RequestParam(required = false)
      @Min(value = 1, message = "Parameter 'scoreFrom' must be at least 1")
      @Parameter(description = "Граница балла за задание")
      Integer scoreFrom,

      @RequestParam(required = false)
      @Parameter(description = "Признак наличия нескольких правильных вариантов ответа")
      Boolean isMultiple,

      @RequestParam(required = false, defaultValue = "DESC")
      @Parameter(description = "Направление сортировки по дате создания: ASC или DESC")
      Sort.Direction sortDirection
  ) {
    return testTaskService.getAllTestTasks(title, status, scoreFrom, isMultiple, sortDirection);
  }

  @Operation(summary = "Получить тестовое задание")
  @ApiResponse(responseCode = "200", description = "Тестовое задание получено",
      content = @Content(schema = @Schema(implementation = TestTaskResponse.class)))
  @ApiResponse(responseCode = "401", description = "Не аутентифицирован",
      content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
  @ApiResponse(responseCode = "403", description = "Недостаточно прав",
      content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
  @ApiResponse(responseCode = "404", description = "Задание не найдено",
      content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
  @ResponseStatus(HttpStatus.OK)
  @GetMapping("/{taskId}")
  public TestTaskResponse getTestTask(
      @AuthenticationPrincipal User user,
      @PathVariable Long taskId
  ) {
    return testTaskService.getTestTask(taskId);
  }

  @Operation(summary = "Обновить тестовое задание")
  @ApiResponse(responseCode = "200", description = "Тестовое задание обновлено",
      content = @Content(schema = @Schema(implementation = TestTaskResponse.class)))
  @ApiResponse(responseCode = "400", description = "Score не меньше 1",
      content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
  @ApiResponse(responseCode = "401", description = "Не аутентифицирован",
      content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
  @ApiResponse(responseCode = "403", description = "Недостаточно прав",
      content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
  @ApiResponse(responseCode = "404", description = "Задание не найдено",
      content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
  @ApiResponse(responseCode = "409", description = "Тестовое задание нарушает бизнес-правила",
      content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
  @ResponseStatus(HttpStatus.OK)
  @PutMapping("/{taskId}")
  public TestTaskResponse updateTestTask(
      @AuthenticationPrincipal User user,
      @Valid @RequestBody TestTaskRequest testTaskRequest,
      @PathVariable Long taskId
  ) {
    return testTaskService.updateTestTask(taskId, testTaskRequest);
  }

  @Operation(summary = "Опубликовать тестовое задание")
  @ApiResponse(responseCode = "200", description = "Тестовое задание опубликовано",
      content = @Content(schema = @Schema(implementation = TestTaskResponse.class)))
  @ApiResponse(responseCode = "401", description = "Не аутентифицирован",
      content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
  @ApiResponse(responseCode = "403", description = "Недостаточно прав",
      content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
  @ApiResponse(responseCode = "404", description = "Задание не найдено",
      content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
  @ApiResponse(responseCode = "409", description = "Нарушает бизнес-правила",
      content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
  @ResponseStatus(HttpStatus.OK)
  @PostMapping("/{taskId}/publish")
  public TestTaskResponse publishTestTask(
      @AuthenticationPrincipal User user,
      @PathVariable Long taskId
  ) {
    return testTaskService.publishTestTask(taskId);
  }

  @Operation(summary = "Архивировать тестовое задание")
  @ApiResponse(responseCode = "200", description = "Тестовое задание архивировано",
      content = @Content(schema = @Schema(implementation = TestTaskResponse.class)))
  @ApiResponse(responseCode = "401", description = "Не аутентифицирован",
      content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
  @ApiResponse(responseCode = "403", description = "Недостаточно прав",
      content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
  @ApiResponse(responseCode = "404", description = "Задание не найдено",
      content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
  @ApiResponse(responseCode = "409", description = "Нарушает бизнес-правила",
      content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
  @ResponseStatus(HttpStatus.OK)
  @PostMapping("/{taskId}/archive")
  public TestTaskResponse archiveTestTask(
      @AuthenticationPrincipal User user,
      @PathVariable Long taskId
  ) {
    return testTaskService.archiveTestTask(taskId);
  }
}
