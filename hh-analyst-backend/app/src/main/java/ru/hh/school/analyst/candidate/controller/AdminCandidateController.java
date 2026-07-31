package ru.hh.school.analyst.candidate.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import ru.hh.school.analyst.candidate.dto.CandidateSelectionResultResponse;
import ru.hh.school.analyst.candidate.dto.UpdateSelectionResultRequest;
import ru.hh.school.analyst.candidate.service.CandidateSelectionResultService;
import ru.hh.school.analyst.candidate.service.CvService;
import ru.hh.school.analyst.candidate.service.UserService;
import ru.hh.school.analyst.exception.dto.ErrorResponse;
import ru.hh.school.analyst.storage.dto.FileResponse;

import java.util.List;

@RestController
@RequestMapping("/api/admin/candidates")
@Tag(name = "Администрирование кандидатов", description = "Управление итогами отбора кандидатов")
public class AdminCandidateController {

  private final UserService userService;
  private final CandidateSelectionResultService selectionResultService;
  private final CvService cvService;

  public AdminCandidateController(
      UserService userService,
      CandidateSelectionResultService selectionResultService,
      CvService cvService) {
    this.userService = userService;
    this.selectionResultService = selectionResultService;
    this.cvService = cvService;
  }

  @Operation(summary = "Установить результат прохождения кандидата вручную")
  @ApiResponses({
      @ApiResponse(responseCode = "200", description = "Результат кандидата обновлён"),
      @ApiResponse(responseCode = "400", description = "Некорректный результат или пользователь не является кандидатом",
          content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
      @ApiResponse(responseCode = "401", description = "Не аутентифицирован",
          content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
      @ApiResponse(responseCode = "403", description = "Недостаточно прав",
          content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
      @ApiResponse(responseCode = "404", description = "Пользователь не найден",
          content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
  })
  @PatchMapping("/{candidateId}/selectionResult")
  public ResponseEntity<Void> updateSelectionResult(
      @PathVariable Long candidateId,
      @RequestBody @Valid UpdateSelectionResultRequest request
  ) {
    userService.updateSelectionResult(candidateId, request.selectionResult());
    return ResponseEntity.ok().build();
  }

  @Operation(summary = "Завершить проверку кандидата")
  @ApiResponses({
      @ApiResponse(responseCode = "200", description = "Проверка кандидата завершена",
          content = @Content(schema = @Schema(implementation = CandidateSelectionResultResponse.class))),
      @ApiResponse(responseCode = "400", description = "Пользователь не является кандидатом или расчёт невозможен",
          content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
      @ApiResponse(responseCode = "401", description = "Не аутентифицирован",
          content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
      @ApiResponse(responseCode = "403", description = "Недостаточно прав",
          content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
      @ApiResponse(responseCode = "404", description = "Пользователь не найден",
          content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
  })
  @PostMapping("/{candidateId}/completeReview")
  public ResponseEntity<CandidateSelectionResultResponse> completeReview(@PathVariable Long candidateId) {
    CandidateSelectionResultResponse response = selectionResultService.completeReview(candidateId);
    return ResponseEntity.ok(response);
  }

  @Operation(summary = "Получить список CV кандидата")
  @ApiResponses({
      @ApiResponse(responseCode = "200", description = "Список файлов получен"),
      @ApiResponse(responseCode = "400", description = "Пользователь не является кандидатом",
          content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
      @ApiResponse(responseCode = "401", description = "Не аутентифицирован",
          content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
      @ApiResponse(responseCode = "403", description = "Недостаточно прав",
          content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
      @ApiResponse(responseCode = "404", description = "Пользователь не найден",
          content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
  })
  @GetMapping("/{candidateId}/cv")
  public ResponseEntity<List<FileResponse>> getCv(@PathVariable Long candidateId) {
    return ResponseEntity.ok(cvService.getAllForAdmin(candidateId));
  }

  @Operation(summary = "Отключить кандидата",
      description = "Отключает доступ кандидата (данные и результаты сохраняются). Доступно только супер-администратору.")
  @ApiResponses({
      @ApiResponse(responseCode = "200", description = "Кандидат отключён"),
      @ApiResponse(responseCode = "401", description = "Не аутентифицирован",
          content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
      @ApiResponse(responseCode = "403", description = "Недостаточно прав",
          content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
      @ApiResponse(responseCode = "404", description = "Пользователь не найден",
          content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
      @ApiResponse(responseCode = "409", description = "Пользователь не является кандидатом",
          content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
  })
  @PreAuthorize("hasRole('SUPER_ADMIN')")
  @PatchMapping("/{candidateId}/disable")
  public ResponseEntity<Void> disableCandidate(@PathVariable Long candidateId) {
    userService.disableCandidate(candidateId);
    return ResponseEntity.ok().build();
  }
}
