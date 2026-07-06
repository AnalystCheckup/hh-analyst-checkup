package ru.hh.school.analyst.submission.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.ModelAttribute;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.RequestMapping;
import ru.hh.school.analyst.candidate.entity.User;
import ru.hh.school.analyst.exception.dto.ErrorResponse;
import ru.hh.school.analyst.submission.dto.OpenTaskAnswerRequest;
import ru.hh.school.analyst.submission.dto.OpenTaskAnswerShortResponse;
import ru.hh.school.analyst.submission.service.OpenTaskAnswerService;

@Tag(name="Ответы к открытым заданиям", description = "Создание, удаление и получение ответов")
@RestController
@RequestMapping("/api/openTasksAnswers")
public class OpenTaskAnswerController {
  private final OpenTaskAnswerService openTaskAnswerService;

  public OpenTaskAnswerController(OpenTaskAnswerService openTaskAnswerService) {
    this.openTaskAnswerService = openTaskAnswerService;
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
  @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
  public ResponseEntity<OpenTaskAnswerShortResponse> createAnswer(
      @AuthenticationPrincipal User user,
      @ModelAttribute @Valid OpenTaskAnswerRequest request
      ) {
    OpenTaskAnswerShortResponse response = openTaskAnswerService.createOrRestore(request, user.getId());
    return ResponseEntity.status(201).body(response);
  }

  @Operation(summary = "Обновить ответ на задание")
  @ApiResponse(
      responseCode = "200",
      description = "Ответ обновлен",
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
  @PutMapping
  public ResponseEntity<OpenTaskAnswerShortResponse> updateAnswer(
      @AuthenticationPrincipal User user,
      @ModelAttribute @Valid OpenTaskAnswerRequest request
  ) {
    OpenTaskAnswerShortResponse response = openTaskAnswerService.update(request, user.getId());
    return ResponseEntity.status(200).body(response);
  }

  @Operation(summary = "Удалить ответ")
  @ApiResponse(
      responseCode = "204",
      description = "Ответ удалён"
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
}
