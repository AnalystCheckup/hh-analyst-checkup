package ru.hh.school.analyst.ai.usecase.review.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import ru.hh.school.analyst.ai.usecase.review.AiReviewNotPossibleException;
import ru.hh.school.analyst.ai.usecase.review.AiReviewUnavailableException;
import ru.hh.school.analyst.ai.usecase.review.OpenTaskAiReviewFacade;
import ru.hh.school.analyst.ai.usecase.review.dto.AiReviewOutcome;
import ru.hh.school.analyst.ai.usecase.review.dto.AiReviewResponse;
import ru.hh.school.analyst.ai.usecase.review.dto.ReviewRejection;
import ru.hh.school.analyst.exception.dto.ErrorResponse;

import java.util.List;

@Tag(name = "Open Task AI Review", description = """
    Нейросеть разбирает ответ кандидата по схеме оценивания задания: градация, балл и оценка
    каждого критерия с дословной цитатой из ответа. Решение принимает администратор.
    [Подробное описание для клиента](https://github.com/AnalystCheckup/hh-analyst-checkup/blob/main/hh-analyst-backend/docs/AI_REVIEW_API.md)
    """)
@RestController
@RequestMapping("/api/admin/openTaskAiReviews")
public class OpenTaskAiReviewController {

  private final OpenTaskAiReviewFacade facade;

  public OpenTaskAiReviewController(OpenTaskAiReviewFacade facade) {
    this.facade = facade;
  }

  @Operation(summary = "Запустить проверку заново",
      description = "Выполняет новую проверку, даже если вердикт уже есть: прежние остаются "
          + "в истории. Занимает от нескольких секунд до минуты — нужен индикатор ожидания.")
  @ApiResponse(responseCode = "200", description = "Вердикт получен",
      content = @Content(schema = @Schema(implementation = AiReviewResponse.class)))
  @ApiResponse(responseCode = "401", description = "Не аутентифицирован",
      content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
  @ApiResponse(responseCode = "403", description = "Нет прав администратора",
      content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
  @ApiResponse(responseCode = "404", description = "Ответ не найден",
      content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
  @ApiResponse(responseCode = "422",
      description = "Проверить нельзя, повтор не поможет — оценивать вручную",
      content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
  @ApiResponse(responseCode = "409",
      description = "Проверка этого ответа уже выполняется — результат появится через несколько секунд",
      content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
  @ApiResponse(responseCode = "503",
      description = "Площадки недоступны или исчерпали квоту — предложить повторить позже",
      content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
  @PostMapping("/{answerId}")
  public AiReviewResponse review(@PathVariable Long answerId) {
    return toResponse(facade.review(answerId));
  }

  @Operation(summary = "Получить последнюю проверку",
      description = "Самый свежий вердикт, к модели не обращается. "
          + "Если проверок не было — 404, тогда запускайте POST.")
  @ApiResponse(responseCode = "200", description = "Проверка найдена",
      content = @Content(schema = @Schema(implementation = AiReviewResponse.class)))
  @ApiResponse(responseCode = "401", description = "Не аутентифицирован",
      content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
  @ApiResponse(responseCode = "403", description = "Нет прав администратора",
      content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
  @ApiResponse(responseCode = "404", description = "Проверка не проводилась",
      content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
  @GetMapping("/{answerId}")
  public AiReviewResponse get(@PathVariable Long answerId) {
    return facade.findLatest(answerId)
        .map(AiReviewResponse::from)
        .orElseThrow(() -> new AiReviewNotFoundException(answerId));
  }

  @Operation(summary = "История проверок ответа",
      description = "Все вердикты, свежие первыми. Нужна, чтобы вернуться к прежней оценке, "
          + "если перегенерация вышла хуже. Пустой список, если проверок не было.")
  @ApiResponse(responseCode = "200", description = "История получена")
  @ApiResponse(responseCode = "401", description = "Не аутентифицирован",
      content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
  @ApiResponse(responseCode = "403", description = "Нет прав администратора",
      content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
  @GetMapping("/{answerId}/history")
  public List<AiReviewResponse> history(@PathVariable Long answerId) {
    return facade.findHistory(answerId).stream().map(AiReviewResponse::from).toList();
  }

  /**
   * Перевод отказа в код ответа. Признак повторяемости у причины уже посчитан — остаётся выбрать
   * между «повторять бесполезно» и «попробуйте позже», чтобы клиент решал по коду, а не разбирал
   * тело.
   */
  private AiReviewResponse toResponse(AiReviewOutcome outcome) {
    if (outcome instanceof AiReviewOutcome.Completed completed) {
      return AiReviewResponse.from(completed);
    }

    ReviewRejection reason = ((AiReviewOutcome.Rejected) outcome).reason();
    throw reason.retryable()
        ? new AiReviewUnavailableException(reason)
        : new AiReviewNotPossibleException(reason);
  }
}
