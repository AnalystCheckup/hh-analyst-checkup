package ru.hh.school.analyst.ai.usecase.review.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import ru.hh.school.analyst.ai.usecase.review.OpenTaskAiReviewFacade;
import ru.hh.school.analyst.ai.usecase.review.dto.AiReviewResponse;
import ru.hh.school.analyst.exception.dto.ErrorResponse;

@Tag(name = "Open Task AI Review", description = """
    Предварительная проверка ответов на открытые задания моделью.

    Оценка вспомогательная: помогает быстрее разобрать очередь, но окончательное решение
    принимает администратор. Результат закрепляется за ответом навсегда — повторная проверка
    не выполняется, и повторный запуск вернёт уже сохранённый вердикт.
    """)
@RestController
@RequestMapping("/api/admin/openTaskAiReviews")
public class OpenTaskAiReviewController {

  private final OpenTaskAiReviewFacade facade;

  public OpenTaskAiReviewController(OpenTaskAiReviewFacade facade) {
    this.facade = facade;
  }

  @Operation(summary = "Запустить предварительную проверку ответа", description = """
      Если проверка уже проводилась, повторного обращения к модели не будет — вернётся
      сохранённый результат.

      Ответ всегда приходит с кодом 200: неудача проверки выражается полем `status`, а не кодом
      HTTP, потому что «модель не смогла» — штатный исход, а не ошибка запроса. Смотрите
      `status`: при `REJECTED` в поле `rejection.retryable` указано, имеет ли смысл повторять.

      Обращение к модели занимает время, обычно единицы секунд, но может доходить до минуты.
      """)
  @ApiResponse(responseCode = "200", description = "Вердикт получен либо проверка не состоялась",
      content = @Content(schema = @Schema(implementation = AiReviewResponse.class)))
  @ApiResponse(responseCode = "401", description = "Не аутентифицирован",
      content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
  @ApiResponse(responseCode = "403", description = "Нет прав администратора",
      content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
  @ApiResponse(responseCode = "404", description = "Ответ не найден",
      content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
  @PostMapping("/{answerId}")
  public AiReviewResponse review(@PathVariable Long answerId) {
    return AiReviewResponse.of(facade.reviewOrGetExisting(answerId));
  }

  @Operation(summary = "Получить сохранённую проверку", description = """
      Возвращает результат ранее выполненной проверки, не обращаясь к модели.
      Если проверка не проводилась — 404.
      """)
  @ApiResponse(responseCode = "200", description = "Проверка найдена",
      content = @Content(schema = @Schema(implementation = AiReviewResponse.class)))
  @ApiResponse(responseCode = "401", description = "Не аутентифицирован",
      content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
  @ApiResponse(responseCode = "403", description = "Нет прав администратора",
      content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
  @ApiResponse(responseCode = "404", description = "Проверка не проводилась",
      content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
  @GetMapping("/{answerId}")
  public ResponseEntity<AiReviewResponse> get(@PathVariable Long answerId) {
    return facade.findExisting(answerId)
        .map(AiReviewResponse::of)
        .map(ResponseEntity::ok)
        .orElseGet(() -> ResponseEntity.notFound().build());
  }
}
