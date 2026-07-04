package ru.hh.school.analyst.review.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.tags.Tag;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import ru.hh.school.analyst.candidate.entity.User;
import ru.hh.school.analyst.exception.dto.ErrorResponse;
import ru.hh.school.analyst.review.dto.CandidateOpenTaskReviewsResponse;
import ru.hh.school.analyst.review.dto.ReviewRequest;
import ru.hh.school.analyst.review.dto.ReviewResponse;
import ru.hh.school.analyst.review.service.OpenTaskReviewService;

import jakarta.validation.Valid;

@Tag(name = "Open Task Review", description = "API для проверки открытых заданий")
@RestController
@RequestMapping("/api/admin/openTaskReviews")
public class OpenTaskReviewController {

  private final OpenTaskReviewService service;

  public OpenTaskReviewController(OpenTaskReviewService service) {
    this.service = service;
  }

  @Operation(summary = "Создать проверку ответа")
  @ApiResponse(responseCode = "200", description = "Проверка создана")
  @ApiResponse(responseCode = "400", description = "Ошибка валидации запроса или состояния ответа")
  @ApiResponse(responseCode = "404", description = "Ответ не найден")
  @ApiResponse(responseCode = "409", description = "Проверка уже существует")
  @PostMapping("/{answerId}")
  public ReviewResponse create(@PathVariable Long answerId,
                               @RequestBody @Valid ReviewRequest req,
                               @AuthenticationPrincipal User user) {
    return service.create(answerId, req, user);
  }

  @Operation(summary = "Обновить проверку ответа")
  @ApiResponse(responseCode = "200", description = "Проверка обновлена")
  @ApiResponse(responseCode = "400", description = "Ошибка валидации (балл или состояние ответа)")
  @ApiResponse(responseCode = "404", description = "Проверка не найдена")
  @PutMapping("/{answerId}")
  public ReviewResponse update(@PathVariable Long answerId,
                               @RequestBody @Valid ReviewRequest req,
                               @AuthenticationPrincipal User user) {
    return service.update(answerId, req, user);
  }

  @Operation(summary = "Получить проверку по answerId")
  @ApiResponse(responseCode = "200", description = "Проверка найдена")
  @ApiResponse(responseCode = "404", description = "Проверка не найдена")
  @GetMapping("/{answerId}")
  public ReviewResponse get(@PathVariable Long answerId) {
    return service.getByAnswerId(answerId);
  }

  @Operation(summary = "Получить все сданные ответы кандидата для проверки")
  @ApiResponse(responseCode = "200", description = "Ответы кандидата получены",
      content = @Content(schema = @Schema(implementation = CandidateOpenTaskReviewsResponse.class)))
  @ApiResponse(responseCode = "400", description = "Указанный пользователь не является кандидатом",
      content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
  @ApiResponse(responseCode = "401", description = "Не аутентифицирован",
      content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
  @ApiResponse(responseCode = "403", description = "Нет прав администратора",
      content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
  @ApiResponse(responseCode = "404", description = "Кандидат не найден",
      content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
  @GetMapping("/candidates/{candidateId}")
  public CandidateOpenTaskReviewsResponse getCandidateReviews(@PathVariable Long candidateId) {
    return service.getCandidateReviews(candidateId);
  }
}
