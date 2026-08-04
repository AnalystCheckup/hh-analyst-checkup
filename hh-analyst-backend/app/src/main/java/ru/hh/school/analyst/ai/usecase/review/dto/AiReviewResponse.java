package ru.hh.school.analyst.ai.usecase.review.dto;

import io.swagger.v3.oas.annotations.media.Schema;

import java.util.List;

/**
 * Ответ на запрос предварительной проверки.
 *
 * <p>Отказ приходит с кодом 200 и полем {@code status}, а не отдельным кодом HTTP. Причина в том,
 * что «модель не смогла» — это штатный исход проверки, а не ошибка запроса: клиент в обоих
 * случаях показывает проверяющему сообщение и решает, предлагать ли повтор. Разные коды HTTP
 * заставляли бы обрабатывать нормальный сценарий в ветке ошибок.
 */
@Schema(description = "Результат предварительной проверки ответа кандидата")
public record AiReviewResponse(

    @Schema(description = "Состоялась ли проверка", requiredMode = Schema.RequiredMode.REQUIRED)
    Status status,

    @Schema(description = "Вердикт модели; null, если проверка не состоялась")
    Verdict verdict,

    @Schema(description = "Причина отказа; null, если проверка состоялась")
    Rejection rejection
) {

  public enum Status {
    @Schema(description = "Вердикт получен") COMPLETED,
    @Schema(description = "Проверка не состоялась, подробности в rejection") REJECTED
  }

  @Schema(description = "Вердикт модели")
  public record Verdict(

      @Schema(description = "Общая градация качества ответа", example = "OK",
          allowableValues = {"WEAK", "OK", "STRONG"})
      AiReviewVerdict.Verdict verdict,

      @Schema(description = "Насколько уверенно вывод следует из текста ответа",
          allowableValues = {"LOW", "MEDIUM", "HIGH"})
      AiReviewVerdict.Confidence confidence,

      @Schema(description = "Предлагаемый балл. Подсказка, а не решение: менее надёжен, чем "
          + "градация, и при расхождении верить следует ей", example = "7")
      Integer suggestedScore,

      @Schema(description = "Максимальный балл задания, чтобы показать балл в виде «7 из 10»",
          example = "10")
      Integer maxScore,

      @Schema(description = "Разбор по критериям схемы оценивания")
      List<Criterion> criteria,

      @Schema(description = "Краткий вывод на русском языке")
      String summary,

      @Schema(description = "Особые обстоятельства, на которые стоит обратить внимание",
          example = "[\"ANSWER_INCOMPLETE\"]")
      List<AiReviewVerdict.Flag> flags,

      @Schema(description = "Модели не хватило бюджета, и эти файлы она видела не целиком. "
          + "Если список непустой, вердикт вынесен по неполному ответу")
      List<String> truncatedFiles,

      @Schema(description = "Какая площадка и модель вынесли вердикт", example = "groq/gpt-oss-120b")
      String provider,

      @Schema(description = "Версия инструкций. Вердикты с разными версиями несопоставимы",
          example = "v3f2a91c4")
      String promptVersion
  ) {
  }

  @Schema(description = "Оценка по одному критерию схемы оценивания")
  public record Criterion(

      @Schema(description = "Формулировка критерия из схемы оценивания")
      String name,

      @Schema(description = "Выполнен ли критерий",
          allowableValues = {"MET", "PARTIAL", "NOT_MET"})
      AiReviewVerdict.Assessment assessment,

      @Schema(description = "Дословный фрагмент ответа кандидата, подтверждающий оценку. "
          + "Проверен на вхождение в текст ответа")
      String evidence,

      @Schema(description = "Пояснение на русском языке")
      String comment
  ) {
  }

  @Schema(description = "Причина, по которой проверка не состоялась")
  public record Rejection(

      @Schema(description = "Машинный код причины", example = "TOO_SHORT")
      String code,

      @Schema(description = "Текст для проверяющего: говорит, что делать дальше",
          example = "Ответ слишком короткий для автоматической проверки, оцените вручную")
      String message,

      @Schema(description = "true — имеет смысл повторить позже, показывайте кнопку повтора. "
          + "false — результат не изменится, отправляйте оценивать вручную")
      boolean retryable
  ) {
  }

  public static AiReviewResponse of(AiReviewOutcome outcome) {
    if (outcome instanceof AiReviewOutcome.Completed completed) {
      return new AiReviewResponse(Status.COMPLETED, toVerdict(completed), null);
    }

    ReviewRejection reason = ((AiReviewOutcome.Rejected) outcome).reason();
    return new AiReviewResponse(Status.REJECTED, null,
        new Rejection(reason.code(), reason.message(), reason.retryable()));
  }

  private static Verdict toVerdict(AiReviewOutcome.Completed completed) {
    AiReviewVerdict verdict = completed.verdict();

    return new Verdict(
        verdict.verdict(),
        verdict.confidence(),
        verdict.suggestedScore(),
        completed.maxScore(),
        verdict.criteria().stream()
            .map(c -> new Criterion(c.name(), c.assessment(), c.evidence(), c.comment()))
            .toList(),
        verdict.summary(),
        verdict.flags(),
        completed.metadata().truncatedLabels(),
        completed.metadata().provider(),
        completed.promptVersion());
  }
}
