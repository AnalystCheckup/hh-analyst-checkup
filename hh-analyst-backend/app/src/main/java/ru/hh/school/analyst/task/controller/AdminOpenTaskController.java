package ru.hh.school.analyst.task.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.ArraySchema;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.validation.annotation.Validated;
import ru.hh.school.analyst.exception.dto.ErrorResponse;
import ru.hh.school.analyst.task.dto.openTask.CreateOpenTaskRequest;
import ru.hh.school.analyst.task.dto.openTask.OpenTaskDetailsResponse;
import ru.hh.school.analyst.task.dto.openTask.OpenTaskShortResponse;
import ru.hh.school.analyst.task.dto.openTask.UpdateOpenTaskRequest;
import ru.hh.school.analyst.task.entity.TaskStatus;
import ru.hh.school.analyst.task.service.OpenTaskService;

import java.util.List;

@Validated
@Tag(name = "Admin Open Tasks", description = "Администрирование открытых заданий")
@RestController
@RequestMapping("/api/admin/openTasks")
public class AdminOpenTaskController {

  private final OpenTaskService openTaskService;

  public AdminOpenTaskController(OpenTaskService openTaskService) {
    this.openTaskService = openTaskService;
  }

  @Operation(summary = "Создать открытое задание")
  @ApiResponse(
      responseCode = "201",
      description = "Открытое задание создано",
      content = @Content(schema = @Schema(implementation = OpenTaskDetailsResponse.class))
  )
  @ApiResponse(
      responseCode = "400",
      description = "Ошибка валидации",
      content = @Content(schema = @Schema(implementation = ErrorResponse.class))
  )
  @ApiResponse(
      responseCode = "500",
      description = "Непредвиденная ошибка сервера",
      content = @Content(schema = @Schema(implementation = ErrorResponse.class))
  )
  @ResponseStatus(HttpStatus.CREATED)
  @PostMapping
  public OpenTaskDetailsResponse createOpenTask(@Valid @RequestBody CreateOpenTaskRequest request) {
    return openTaskService.createOpenTask(request);
  }

  @Operation(
      summary = "Получить список открытых заданий",
      description = """
          Возвращает открытые задания с возможностью фильтрации по названию,
          статусу, минимальному максимальному баллу и наличию кодового блока.
          По умолчанию задания сортируются по дате создания от новых к старым
          """
  )
  @ApiResponse(
      responseCode = "200",
      description = "Список открытых заданий получен",
      content = @Content(array = @ArraySchema(schema = @Schema(implementation = OpenTaskShortResponse.class)))
  )
  @ApiResponse(
      responseCode = "400",
      description = "Некорректные параметры фильтрации",
      content = @Content(schema = @Schema(implementation = ErrorResponse.class))
  )
  @GetMapping
  public List<OpenTaskShortResponse> getOpenTasks(
      @RequestParam(required = false)
      @Parameter(description = "Часть названия задания, поиск без учёта регистра")
      String title,

      @RequestParam(required = false)
      @Parameter(description = "Статус задания")
      TaskStatus status,

      @RequestParam(required = false)
      @Min(value = 1, message = "Parameter 'maxScoreFrom' must be at least 1")
      @Max(value = 100, message = "Parameter 'maxScoreFrom' must not exceed 100")
      @Parameter(description = "Нижняя граница максимального балла задания")
      Integer maxScoreFrom,

      @RequestParam(required = false)
      @Parameter(description = "Признак наличия кодового блока")
      Boolean withCoding,

      @RequestParam(required = false, defaultValue = "DESC")
      @Parameter(description = "Направление сортировки по дате создания: ASC или DESC")
      Sort.Direction sortDirection
  ) {
    return openTaskService.getOpenTasks(title, status, maxScoreFrom, withCoding, sortDirection);
  }

  @Operation(summary = "Получить карточку открытого задания")
  @ApiResponse(
      responseCode = "200",
      description = "Карточка открытого задания получена",
      content = @Content(schema = @Schema(implementation = OpenTaskDetailsResponse.class))
  )
  @ApiResponse(
      responseCode = "404",
      description = "Открытое задание не найдено",
      content = @Content(schema = @Schema(implementation = ErrorResponse.class))
  )
  @ApiResponse(
      responseCode = "500",
      description = "Непредвиденная ошибка сервера",
      content = @Content(schema = @Schema(implementation = ErrorResponse.class))
  )
  @GetMapping("/{openTaskId}")
  public OpenTaskDetailsResponse getOpenTaskById(@PathVariable Long openTaskId) {
    return openTaskService.getOpenTaskById(openTaskId);
  }

  @Operation(summary = "Редактировать открытое задание")
  @ApiResponse(
      responseCode = "200",
      description = "Открытое задание отредактировано",
      content = @Content(schema = @Schema(implementation = OpenTaskDetailsResponse.class))
  )
  @ApiResponse(
      responseCode = "400",
      description = "Ошибка валидации",
      content = @Content(schema = @Schema(implementation = ErrorResponse.class))
  )
  @ApiResponse(
      responseCode = "404",
      description = "Открытое задание не найдено",
      content = @Content(schema = @Schema(implementation = ErrorResponse.class))
  )
  @ApiResponse(
      responseCode = "409",
      description = "Открытое задание нельзя редактировать в текущем статусе",
      content = @Content(schema = @Schema(implementation = ErrorResponse.class))
  )
  @ApiResponse(
      responseCode = "500",
      description = "Непредвиденная ошибка сервера",
      content = @Content(schema = @Schema(implementation = ErrorResponse.class))
  )
  @PutMapping("/{openTaskId}")
  public OpenTaskDetailsResponse updateOpenTask(
      @PathVariable Long openTaskId,
      @Valid @RequestBody UpdateOpenTaskRequest request
  ) {
    return openTaskService.updateOpenTask(openTaskId, request);
  }

  @Operation(summary = "Опубликовать открытое задание")
  @ApiResponse(
      responseCode = "200",
      description = "Открытое задание опубликовано",
      content = @Content(schema = @Schema(implementation = OpenTaskDetailsResponse.class))
  )
  @ApiResponse(
      responseCode = "404",
      description = "Открытое задание не найдено",
      content = @Content(schema = @Schema(implementation = ErrorResponse.class))
  )
  @ApiResponse(
      responseCode = "409",
      description = "Открытое задание нельзя опубликовать в текущем статусе",
      content = @Content(schema = @Schema(implementation = ErrorResponse.class))
  )
  @ApiResponse(
      responseCode = "500",
      description = "Непредвиденная ошибка сервера",
      content = @Content(schema = @Schema(implementation = ErrorResponse.class))
  )
  @PostMapping("/{openTaskId}/publish")
  public OpenTaskDetailsResponse publishOpenTask(@PathVariable Long openTaskId) {
    return openTaskService.publishOpenTask(openTaskId);
  }

  @Operation(summary = "Архивировать открытое задание")
  @ApiResponse(
      responseCode = "200",
      description = "Открытое задание архивировано",
      content = @Content(schema = @Schema(implementation = OpenTaskDetailsResponse.class))
  )
  @ApiResponse(
      responseCode = "404",
      description = "Открытое задание не найдено",
      content = @Content(schema = @Schema(implementation = ErrorResponse.class))
  )
  @ApiResponse(
      responseCode = "409",
      description = "Открытое задание нельзя архивировать в текущем статусе",
      content = @Content(schema = @Schema(implementation = ErrorResponse.class))
  )
  @ApiResponse(
      responseCode = "500",
      description = "Непредвиденная ошибка сервера",
      content = @Content(schema = @Schema(implementation = ErrorResponse.class))
  )
  @PostMapping("/{openTaskId}/archive")
  public OpenTaskDetailsResponse archiveOpenTask(@PathVariable Long openTaskId) {
    return openTaskService.archiveOpenTask(openTaskId);
  }
}
