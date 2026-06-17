package ru.hh.school.analyst.task.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import ru.hh.school.analyst.task.entity.OpenTaskKind;
import ru.hh.school.analyst.task.entity.Task;
import ru.hh.school.analyst.task.entity.TaskStatus;
import ru.hh.school.analyst.task.entity.TaskType;

import java.time.Instant;

@Schema(description = "Детальная информация о задании")
public record TaskDetailsResponse(

    @Schema(description = "Идентификатор задания", example = "67")
    Long id,

    @Schema(description = "Название задания", example = "Dataset analysis task")
    String title,

    @Schema(description = "Краткое описание задания", example = "Analyze the dataset and prepare conclusions")
    String shortDescription,

    @Schema(description = "Полное условие задания", example = "Download the dataset, analyze the data, and upload the result file")
    String conditionText,

    @Schema(description = "Тип задания", example = "OPEN")
    TaskType type,

    @Schema(description = "Тип открытого задания", example = "CODE")
    OpenTaskKind openTaskKind,

    @Schema(description = "Статус задания", example = "DRAFT")
    TaskStatus status,

    @Schema(description = "Максимальный балл", example = "100")
    Integer maxScore,

    @Schema(description = "Схема оценивания", example = "Correct analysis - 60 points; formatting - 20 points; conclusions - 20 points")
    String markingScheme,

    @Schema(description = "Дата создания задания", example = "2026-06-08T15:20:00Z")
    Instant createdAt,

    @Schema(description = "Дата последнего обновления задания", example = "2026-06-08T15:25:00Z")
    Instant updatedAt,

    @Schema(description = "Дата публикации задания", example = "2026-06-08T15:30:00Z")
    Instant publishedAt,

    @Schema(description = "Дата архивации задания", example = "2026-06-08T16:00:00Z")
    Instant archivedAt
) {

  public static TaskDetailsResponse from(Task task) {
    return new TaskDetailsResponse(
        task.getId(),
        task.getTitle(),
        task.getShortDescription(),
        task.getConditionText(),
        task.getType(),
        task.getOpenTaskKind(),
        task.getStatus(),
        task.getMaxScore(),
        task.getMarkingScheme(),
        task.getCreatedAt(),
        task.getUpdatedAt(),
        task.getPublishedAt(),
        task.getArchivedAt()
    );
  }
}
