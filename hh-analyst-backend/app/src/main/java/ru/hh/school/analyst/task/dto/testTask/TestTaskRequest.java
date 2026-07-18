package ru.hh.school.analyst.task.dto.testTask;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import ru.hh.school.analyst.task.dto.testAnswerOption.TestAnswerOptionRequest;

import java.util.List;

public record TestTaskRequest(
    @Schema(description = "Формулировка вопроса", example = "Название")
    @NotBlank(message = "Title for test task is required")
    @Size(max = 255)
    String title,

    @Schema(description = "Флаг для обозначения кол-ва правильных вопросов", example = "true")
    @NotNull(message = "isMultiple flag is required")
    Boolean isMultiple,

    @Schema(description = "Кол-во баллов за правильный ответ на задание", example = "10")
    @NotNull(message = "Score is required")
    @Min(value = 1)
    Integer score,

    @Schema(description = "Варианты ответа на вопрос")
    @Valid
    @NotNull
    List<TestAnswerOptionRequest> answerOptions
) {
}
