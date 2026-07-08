package ru.hh.school.analyst.submission.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.ArraySchema;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import ru.hh.school.analyst.candidate.entity.User;
import ru.hh.school.analyst.exception.dto.ErrorResponse;
import ru.hh.school.analyst.storage.dto.FileResponse;
import ru.hh.school.analyst.submission.dto.OpenTaskAnswerCreateRequest;
import ru.hh.school.analyst.submission.dto.OpenTaskAnswerShortResponse;
import ru.hh.school.analyst.submission.service.OpenTaskAnswerFileService;
import ru.hh.school.analyst.submission.service.OpenTaskAnswerService;

import java.util.List;

@Tag(name = "Ответы к открытым заданиям", description = "Создание, удаление и получение ответов")
@RestController
@RequestMapping("/api/openTasksAnswers")
public class OpenTaskAnswerController {
  private final OpenTaskAnswerService openTaskAnswerService;
  private final OpenTaskAnswerFileService openTaskAnswerFileService;

  public OpenTaskAnswerController(OpenTaskAnswerService openTaskAnswerService, OpenTaskAnswerFileService openTaskAnswerFileService) {
    this.openTaskAnswerService = openTaskAnswerService;
    this.openTaskAnswerFileService = openTaskAnswerFileService;
  }

  @Operation(summary = "Создать ответ на задание")
  @ApiResponse(
      responseCode = "201",
      description = "Ответ создан",
      content = @Content(schema = @Schema(implementation = OpenTaskAnswerShortResponse.class))
  )
  @ApiResponse(
      responseCode = "400",
      description = "Некорректный запрос",
      content = @Content(schema = @Schema(implementation = ErrorResponse.class))
  )
  @ApiResponse(
      responseCode = "404",
      description = "Задание не найдено",
      content = @Content(schema = @Schema(implementation = ErrorResponse.class))
  )
  @PostMapping
  public ResponseEntity<OpenTaskAnswerShortResponse> createAnswer(
      @AuthenticationPrincipal User user,
      @RequestBody @Valid OpenTaskAnswerCreateRequest request
  ) {
    OpenTaskAnswerShortResponse response = openTaskAnswerService.create(request, user.getId());
    return ResponseEntity.status(201).body(response);
  }

  @Operation(summary = "Удалить ответ")
  @ApiResponse(
      responseCode = "204",
      description = "Ответ удалён"
  )
  @ApiResponse(
      responseCode = "403",
      description = "Нет доступа",
      content = @Content(schema = @Schema(implementation = ErrorResponse.class))
  )
  @ApiResponse(
      responseCode = "404",
      description = "Ответ не найден",
      content = @Content(schema = @Schema(implementation = ErrorResponse.class))
  )
  @DeleteMapping("/{answerId}")
  public ResponseEntity<?> deleteAnswer(
      @AuthenticationPrincipal User user,
      @PathVariable Long answerId
  ) {
    openTaskAnswerService.delete(answerId, user.getId());
    return ResponseEntity.status(204).build();
  }

  @Operation(summary = "Отправить все ответы к заданиям на проверку")
  @ApiResponse(
      responseCode = "204",
      description = "Ответ отправлен на проверку"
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
  @PatchMapping("/submit")
  public ResponseEntity<?> submitAnswers(
      @AuthenticationPrincipal User user
  ) {
    openTaskAnswerService.submitAllAnswers(user.getId());
    return ResponseEntity.status(204).build();
  }

  @Operation(summary = "Получить свои ответы по заданию")
  @ApiResponse(
      responseCode = "200",
      description = "Список ответов",
      content = @Content(array = @ArraySchema(schema = @Schema(implementation = OpenTaskAnswerShortResponse.class)))
  )
  @ApiResponse(
      responseCode = "404",
      description = "Задание не найдено",
      content = @Content(schema = @Schema(implementation = ErrorResponse.class))
  )
  @GetMapping("/{openTaskId}")
  public ResponseEntity<List<OpenTaskAnswerShortResponse>> getAnswers(
      @AuthenticationPrincipal User user,
      @PathVariable Long openTaskId
  ) {
    List<OpenTaskAnswerShortResponse> answers = openTaskAnswerService.getAnswers(user.getId(), openTaskId, null);
    return ResponseEntity.ok(answers);
  }

  @Operation(summary = "Получить решение по назначению")
  @GetMapping("/assignment/{assignmentId}")
  public ResponseEntity<OpenTaskAnswerShortResponse>
  getAnswerByAssignment(
      @AuthenticationPrincipal User user,
      @PathVariable Long assignmentId
  ) {
    return ResponseEntity.ok(
        openTaskAnswerService.getByAssignment(assignmentId, user.getId())
    );
  }

  @Operation(summary = "Получить файлы ответа")
  @ApiResponse(responseCode = "200", description = "Список файлов ответа",
      content = @Content(array = @ArraySchema(schema = @Schema(implementation = FileResponse.class))))
  @ApiResponse(responseCode = "403", description = "Нет доступа",
      content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
  @ApiResponse(responseCode = "404", description = "Ответ не найден",
      content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
  @GetMapping("/{answerId}/files")
  public ResponseEntity<List<FileResponse>> getAnswerFiles(
      @AuthenticationPrincipal User user,
      @PathVariable Long answerId
  ) {
    return ResponseEntity.ok(
        openTaskAnswerFileService.getFiles(answerId, user)
    );
  }

  @Operation(summary = "Загрузить файл к ответу")
  @ApiResponse(responseCode = "201", description = "Файл загружен",
      content = @Content(schema = @Schema(implementation = FileResponse.class)))
  @ApiResponse(responseCode = "400", description = "Некорректный файл или ответ нельзя редактировать",
      content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
  @ApiResponse(responseCode = "403", description = "Нет доступа",
      content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
  @ApiResponse(responseCode = "404", description = "Ответ не найден",
      content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
  @PostMapping(value = "/{answerId}/files", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
  public ResponseEntity<FileResponse> uploadAnswerFile(
      @AuthenticationPrincipal User user,
      @PathVariable Long answerId,
      @RequestParam("file") MultipartFile file
  ) {
    FileResponse response = openTaskAnswerFileService.upload(answerId, file, user);
    return ResponseEntity.status(HttpStatus.CREATED).body(response);
  }

  @Operation(summary = "Удалить файл ответа")
  @ApiResponse(responseCode = "204", description = "Файл удалён")
  @ApiResponse(responseCode = "400", description = "Файл нельзя удалить после сдачи ответа",
      content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
  @ApiResponse(responseCode = "403", description = "Нет доступа",
      content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
  @ApiResponse(responseCode = "404", description = "Ответ или файл не найден",
      content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
  @DeleteMapping("/{answerId}/files/{fileId}")
  public ResponseEntity<Void> deleteAnswerFile(
      @AuthenticationPrincipal User user,
      @PathVariable Long answerId,
      @PathVariable Long fileId
  ) {
    openTaskAnswerFileService.delete(answerId, fileId, user);
    return ResponseEntity.noContent().build();
  }
}
