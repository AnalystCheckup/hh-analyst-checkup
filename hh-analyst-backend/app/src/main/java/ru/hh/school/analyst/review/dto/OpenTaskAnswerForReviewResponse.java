package ru.hh.school.analyst.review.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import ru.hh.school.analyst.review.entity.OpenTaskReview;
import ru.hh.school.analyst.storage.dto.FileShortResponse;
import ru.hh.school.analyst.submission.entity.AnswerStatus;
import ru.hh.school.analyst.submission.entity.OpenTaskAnswer;
import ru.hh.school.analyst.task.entity.OpenTask;

import java.time.Instant;
import java.util.List;

@Schema(description = "Ответ кандидата для административной проверки")
public record OpenTaskAnswerForReviewResponse(

    @Schema(description = "Идентификатор ответа")
    Long answerId,

    @Schema(description = "Идентификатор назначения")
    Long assignmentId,

    @Schema(description = "Идентификатор открытого задания")
    Long openTaskId,

    @Schema(description = "Название задания")
    String taskTitle,

    @Schema(description = "Условие задания")
    String conditionText,

    @Schema(description = "Предполагает ли задание написание кода")
    Boolean withCoding,

    @Schema(description = "Максимальный балл")
    Integer maxScore,

    @Schema(description = "Схема оценивания")
    String markingScheme,

    @Schema(description = "Статус ответа")
    AnswerStatus answerStatus,

    @Schema(description = "Время сдачи ответа")
    Instant submittedAt,

    @Schema(description = "Текущая проверка; null, если ответ ещё не проверен")
    ReviewResponse review,

    @Schema(description = "Файлы, приложенные к заданию")
    List<FileShortResponse> taskFiles,

    @Schema(description = "Файлы ответа кандидата")
    List<FileShortResponse> files
) {

  public static OpenTaskAnswerForReviewResponse from(OpenTaskAnswer answer, OpenTaskReview review, List<FileShortResponse> taskFiles, List<FileShortResponse> answerFiles) {
    OpenTask task = answer.getCandidateTaskAssignment().getOpenTask();

    return new OpenTaskAnswerForReviewResponse(
        answer.getId(),
        answer.getCandidateTaskAssignment().getId(),
        task.getId(),
        task.getTitle(),
        task.getConditionText(),
        task.getWithCoding(),
        task.getMaxScore(),
        task.getMarkingScheme(),
        answer.getStatus(),
        answer.getSubmittedAt(),
        review == null ? null : ReviewResponse.from(review),
        taskFiles,
        answerFiles
    );
  }
}
