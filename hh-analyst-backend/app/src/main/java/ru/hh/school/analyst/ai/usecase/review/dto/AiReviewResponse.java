package ru.hh.school.analyst.ai.usecase.review.dto;

import io.swagger.v3.oas.annotations.media.Schema;

import java.util.List;

/**
 * Вердикт предварительной проверки.
 *
 * <p>Приходит только при успехе, с кодом 200. Неудача выражается кодом HTTP и стандартным
 * {@code ErrorResponse} — как во всех остальных методах API, чтобы клиенту не приходилось держать
 * отдельную ветку разбора ради одного эндпоинта.
 */
@Schema(description = "Предварительная оценка ответа кандидата")
public record AiReviewResponse(

    @Schema(description = "Общая градация качества ответа. Основная величина: при расхождении "
        + "с баллом верить следует ей. "
        + "WEAK — большинство критериев не выполнено; "
        + "OK — основное сделано, есть заметные пробелы; "
        + "STRONG — выполнено почти всё, замечания непринципиальны",
        example = "OK", allowableValues = {"WEAK", "OK", "STRONG"})
    AiReviewVerdict.Verdict verdict,

    @Schema(description = "Насколько уверенно вывод следует из текста ответа. "
        + "LOW ставится, когда ответ обрывочен, плохо читается или схема оценивания допускает "
        + "разные толкования — в этом случае уместно предупредить проверяющего, что оценка шаткая",
        example = "HIGH", allowableValues = {"LOW", "MEDIUM", "HIGH"})
    AiReviewVerdict.Confidence confidence,

    @Schema(description = "Предлагаемый балл. Подсказка, а не решение", example = "7")
    Integer suggestedScore,

    @Schema(description = "Максимальный балл задания — чтобы показать «7 из 10»", example = "10")
    Integer maxScore,

    @Schema(description = "Краткий вывод на русском языке. Годится для свёрнутого состояния",
        example = "Ответ покрывает основные критерии, есть пробел в обосновании выборки")
    String summary,

    @Schema(description = "Разбор по пунктам схемы оценивания: за что именно поставлена оценка")
    List<Criterion> criteria,

    @Schema(description = "Особые обстоятельства, отмеченные моделью. "
        + "EMPTY_OR_OFFTOPIC — ответ не по теме задания или содержательно пуст; "
        + "SUSPECTED_PROMPT_INJECTION — кандидат пытался повлиять на проверку, показывать заметно; "
        + "ANSWER_INCOMPLETE — ответ обрывается или закрывает лишь часть требований; "
        + "RUBRIC_UNCLEAR — схема оценивания сформулирована расплывчато. "
        + "Пустой список — обычный случай",
        example = "[\"ANSWER_INCOMPLETE\"]")
    List<AiReviewVerdict.Flag> flags,

    @Schema(description = "Файлы, которые не поместились в бюджет модели целиком. Если список "
        + "непустой — вердикт вынесен по неполному ответу, и об этом надо предупредить")
    List<String> truncatedFiles
) {

  @Schema(description = "Оценка по одному пункту схемы оценивания")
  public record Criterion(

      @Schema(description = "Формулировка критерия, взятая из схемы оценивания задания",
          example = "Локализована стадия воронки, на которой происходит потеря")
      String name,

      @Schema(description = "Выполнен ли этот пункт схемы оценивания. "
          + "MET — выполнен; "
          + "PARTIAL — выполнен частично; "
          + "NOT_MET — не выполнен",
          example = "MET", allowableValues = {"MET", "PARTIAL", "NOT_MET"})
      AiReviewVerdict.Assessment assessment,

      @Schema(description = "Дословная цитата из ответа кандидата, подтверждающая оценку. "
          + "Проверена на вхождение в текст: если модель её выдумает, вердикт не будет выдан. "
          + "Можно подсвечивать в исходном файле",
          example = "Основная потеря происходит на шаге подтверждения телефона")
      String evidence,

      @Schema(description = "Пояснение на русском языке",
          example = "Кандидат чётко указал этап падения конверсии")
      String comment
  ) {
  }

  public static AiReviewResponse from(AiReviewOutcome.Completed completed) {
    AiReviewVerdict verdict = completed.verdict();

    return new AiReviewResponse(
        verdict.verdict(),
        verdict.confidence(),
        verdict.suggestedScore(),
        completed.maxScore(),
        verdict.summary(),
        verdict.criteria().stream()
            .map(c -> new Criterion(c.name(), c.assessment(), c.evidence(), c.comment()))
            .toList(),
        verdict.flags(),
        completed.metadata().truncatedLabels());
  }
}
