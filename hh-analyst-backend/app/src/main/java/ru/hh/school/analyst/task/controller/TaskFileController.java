package ru.hh.school.analyst.task.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.ArraySchema;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import ru.hh.school.analyst.assignment.service.CandidateTaskAssignmentService;
import ru.hh.school.analyst.candidate.entity.Role;
import ru.hh.school.analyst.candidate.entity.User;
import ru.hh.school.analyst.exception.dto.ErrorResponse;
import ru.hh.school.analyst.storage.dto.FileResponse;
import ru.hh.school.analyst.storage.entity.FileEntityType;
import ru.hh.school.analyst.storage.mapper.FileMapper;
import ru.hh.school.analyst.storage.service.FileService;
import ru.hh.school.analyst.task.service.OpenTaskService;

import java.util.List;

@RestController
@RequestMapping("/api/tasks/{taskId}/files")
@Tag(name = "Файлы задания", description = "Файлы условия задания")
public class TaskFileController {

  private final FileService fileService;
  private final FileMapper fileMapper;
  private final OpenTaskService openTaskService;
  private final CandidateTaskAssignmentService assignmentService;

  public TaskFileController(
      FileService fileService,
      FileMapper fileMapper,
      OpenTaskService openTaskService,
      CandidateTaskAssignmentService assignmentService
  ) {
    this.fileService = fileService;
    this.fileMapper = fileMapper;
    this.openTaskService = openTaskService;
    this.assignmentService = assignmentService;
  }

  @Operation(
      summary = "Получить файлы условия задания",
      description = "Возвращает список файлов, прикреплённых к условию задания."
  )
  @ApiResponses({
      @ApiResponse(responseCode = "200", description = "Список файлов получен",
          content = @Content(array = @ArraySchema(schema = @Schema(implementation = FileResponse.class)))),
      @ApiResponse(responseCode = "401", description = "Не аутентифицирован",
          content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
      @ApiResponse(responseCode = "403", description = "Недостаточно прав",
          content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
  })
  @GetMapping
  public ResponseEntity<List<FileResponse>> getFiles(@PathVariable Long taskId, @AuthenticationPrincipal User user) {
    if (user.getRole() == Role.ADMIN) {
      openTaskService.getByIdOrThrow(taskId);
    } else {
      openTaskService.ensureOpenTaskIsPublished(taskId);
      assignmentService.ensureAssignedToUser(taskId, user.getId());
    }

    return ResponseEntity.ok(fileService.getFiles(FileEntityType.TASK, taskId).stream()
        .map(fileMapper::toResponse)
        .toList());
  }
}
