package ru.hh.school.analyst.task.dto.testAnswerOption;

import io.swagger.v3.oas.annotations.media.Schema;

public record TestAnswerOptionResponse (
    @Schema(description = "Id варианта ответа", example = "1")
    Long id,

    @Schema(description = "Текст варианта ответа", example = "Вариант ответа")
    String text,

    @Schema(description = "Отметка правильности ответа", example = "true")
    Boolean isCorrect
){
}
