package ru.hh.school.analyst.task.dto.testTask;

import io.swagger.v3.oas.annotations.media.Schema;
import ru.hh.school.analyst.task.dto.testAnswerOption.TestAnswerOptionForCandidateResponse;

import java.util.List;

public record TestTaskForCandidateResponse(
    Long id,

    @Schema(description = "Формулировка вопроса", example = "")
    String title,

    @Schema(description = "Флаг для обозначения кол-ва правильных вопросов", example = "true")
    Boolean isMultiple,

    @Schema(description = "Кол-во баллов за правильный ответ на задание", example = "10")
    Integer score,

    @Schema(description = "Варианты ответа на вопрос")
    List<TestAnswerOptionForCandidateResponse> answerOptions
) {
}
