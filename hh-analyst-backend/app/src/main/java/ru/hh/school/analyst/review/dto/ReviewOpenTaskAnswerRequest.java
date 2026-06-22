package ru.hh.school.analyst.review.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

@Schema(description = "Запрос на проверку открытого ответа")
public record ReviewOpenTaskAnswerRequest(

    @Schema(description = "Балл за ответ", example = "85")
    @NotNull(message = "Score is required")
    @Min(value = 0, message = "Score must be at least 0")
    Integer score,

    @Schema(description = "Комментарий проверяющего", example = "Хорошее решение, но не хватает пояснений по выводам")
    String comment
) {
}
