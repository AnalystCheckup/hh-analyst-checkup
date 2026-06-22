package ru.hh.school.analyst.review.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.ArraySchema;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import ru.hh.school.analyst.candidate.entity.User;
import ru.hh.school.analyst.exception.dto.ErrorResponse;
import ru.hh.school.analyst.review.dto.OpenTaskAnswerDetailsResponse;
import ru.hh.school.analyst.review.dto.OpenTaskAnswerShortResponse;
import ru.hh.school.analyst.review.dto.OpenTaskReviewResponse;
import ru.hh.school.analyst.review.dto.ReviewOpenTaskAnswerRequest;
import ru.hh.school.analyst.review.service.OpenTaskReviewService;

import java.util.List;

@Tag(name = "Admin Open Task Reviews", description = "Проверка открытых ответов кандидатов")
@RestController
@RequestMapping("/api/admin/open-task-answers")
public class AdminOpenTaskReviewController {

  private final OpenTaskReviewService openTaskReviewService;

  public AdminOpenTaskReviewController(OpenTaskReviewService openTaskReviewService) {
    this.openTaskReviewService = openTaskReviewService;
  }

  @Operation(summary = "Получить список сданных открытых ответов")
  @ApiResponse(
      responseCode = "200",
      description = "Список сданных ответов получен",
      content = @Content(array = @ArraySchema(schema = @Schema(implementation = OpenTaskAnswerShortResponse.class)))
  )
  @GetMapping
  public List<OpenTaskAnswerShortResponse> getSubmittedAnswers() {
    return openTaskReviewService.getSubmittedAnswers();
  }

  @Operation(summary = "Получить карточку открытого ответа")
  @ApiResponse(
      responseCode = "200",
      description = "Карточка ответа получена",
      content = @Content(schema = @Schema(implementation = OpenTaskAnswerDetailsResponse.class))
  )
  @ApiResponse(
      responseCode = "404",
      description = "Ответ не найден",
      content = @Content(schema = @Schema(implementation = ErrorResponse.class))
  )
  @GetMapping("/{answerId}")
  public OpenTaskAnswerDetailsResponse getAnswerById(@PathVariable Long answerId) {
    return openTaskReviewService.getAnswerById(answerId);
  }

  @Operation(summary = "Проверить открытый ответ")
  @ApiResponse(
      responseCode = "200",
      description = "Ответ проверен",
      content = @Content(schema = @Schema(implementation = OpenTaskReviewResponse.class))
  )
  @ApiResponse(
      responseCode = "400",
      description = "Ошибка валидации",
      content = @Content(schema = @Schema(implementation = ErrorResponse.class))
  )
  @ApiResponse(
      responseCode = "404",
      description = "Ответ не найден",
      content = @Content(schema = @Schema(implementation = ErrorResponse.class))
  )
  @ApiResponse(
      responseCode = "409",
      description = "Ответ нельзя проверить в текущем состоянии",
      content = @Content(schema = @Schema(implementation = ErrorResponse.class))
  )
  @PostMapping("/{answerId}/review")
  public OpenTaskReviewResponse reviewAnswer(
      @PathVariable Long answerId,
      @Valid @RequestBody ReviewOpenTaskAnswerRequest request,
      @AuthenticationPrincipal User reviewer
  ) {
    return openTaskReviewService.reviewAnswer(answerId, request, reviewer);
  }

  @Operation(summary = "Обновить проверку открытого ответа")
  @ApiResponse(
      responseCode = "200",
      description = "Проверка обновлена",
      content = @Content(schema = @Schema(implementation = OpenTaskReviewResponse.class))
  )
  @ApiResponse(
      responseCode = "400",
      description = "Ошибка валидации",
      content = @Content(schema = @Schema(implementation = ErrorResponse.class))
  )
  @ApiResponse(
      responseCode = "404",
      description = "Ответ не найден",
      content = @Content(schema = @Schema(implementation = ErrorResponse.class))
  )
  @ApiResponse(
      responseCode = "409",
      description = "Проверку нельзя обновить",
      content = @Content(schema = @Schema(implementation = ErrorResponse.class))
  )
  @PutMapping("/{answerId}/review")
  public OpenTaskReviewResponse updateReview(
      @PathVariable Long answerId,
      @Valid @RequestBody ReviewOpenTaskAnswerRequest request,
      @AuthenticationPrincipal User reviewer
  ) {
    return openTaskReviewService.updateReview(answerId, request, reviewer);
  }
}
