package ru.hh.school.analyst.task.dto.openTask;

import io.swagger.v3.oas.annotations.media.Schema;
import ru.hh.school.analyst.task.entity.OpenTask;
import ru.hh.school.analyst.task.entity.TaskStatus;

import java.time.Instant;

@Schema(description = "Детальная информация об открытом задании")
public record OpenTaskDetailsResponse(

    @Schema(description = "Идентификатор открытого задания", example = "67")
    Long id,

    @Schema(description = "Название открытого задания", example = "Dataset analysis task")
    String title,

    @Schema(description = "Полное условие открытого задания", example = "Download the dataset, analyze the data, and upload the result file")
    String conditionText,

    @Schema(description = "Признак открытого задания с кодом", example = "true")
    Boolean withCoding,

    @Schema(description = "Статус открытого задания", example = "DRAFT")
    TaskStatus status,

    @Schema(description = "Максимальный балл", example = "100")
    Integer maxScore,

    @Schema(description = "Схема оценивания", example = "Correct analysis - 60 points; formatting - 20 points; conclusions - 20 points")
    String markingScheme,

    @Schema(description = "Дата создания открытого задания", example = "2026-06-08T15:20:00Z")
    Instant createdAt,

    @Schema(description = "Дата последнего обновления открытого задания", example = "2026-06-08T15:25:00Z")
    Instant updatedAt,

    @Schema(description = "Дата публикации открытого задания", example = "2026-06-08T15:30:00Z")
    Instant publishedAt,

    @Schema(description = "Дата архивации открытого задания", example = "2026-06-08T16:00:00Z")
    Instant archivedAt,

    @Schema(description = "Признак того, что задание уже назначено хотя бы одному кандидату", example = "false")
    Boolean hasAssignments
) {

  public static OpenTaskDetailsResponse from(OpenTask openTask, boolean hasAssignments) {
    return new OpenTaskDetailsResponse(
        openTask.getId(),
        openTask.getTitle(),
        openTask.getConditionText(),
        openTask.getWithCoding(),
        openTask.getStatus(),
        openTask.getMaxScore(),
        openTask.getMarkingScheme(),
        openTask.getCreatedAt(),
        openTask.getUpdatedAt(),
        openTask.getPublishedAt(),
        openTask.getArchivedAt(),
        hasAssignments
    );
  }
}
