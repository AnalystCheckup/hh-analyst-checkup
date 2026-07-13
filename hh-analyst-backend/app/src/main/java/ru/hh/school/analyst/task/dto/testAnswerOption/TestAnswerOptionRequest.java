package ru.hh.school.analyst.task.dto.testAnswerOption;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record TestAnswerOptionRequest(
    @Schema(description = "Id варианта ответа", example = "1")
    Long id,

    @Schema(description = "Текст варианта ответа", example = "Вариант ответа")
    @NotBlank(message = "Text for answer option is required")
    String text,

    @Schema(description = "Отметка правильности ответа", example = "true")
    @NotNull(message = "isCorrect flag is required")
    Boolean isCorrect
) {
}
