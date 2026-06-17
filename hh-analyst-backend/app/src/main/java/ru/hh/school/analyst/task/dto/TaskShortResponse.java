package ru.hh.school.analyst.task.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import ru.hh.school.analyst.task.entity.OpenTaskKind;
import ru.hh.school.analyst.task.entity.Task;
import ru.hh.school.analyst.task.entity.TaskStatus;
import ru.hh.school.analyst.task.entity.TaskType;

import java.time.Instant;

@Schema(description = "Краткая информация о задании для списка")
public record TaskShortResponse(

    @Schema(description = "Идентификатор задания", example = "67")
    Long id,

    @Schema(description = "Название задания", example = "Dataset analysis task")
    String title,

    @Schema(description = "Краткое описание задания", example = "Analyze the dataset and prepare conclusions")
    String shortDescription,

    @Schema(description = "Тип задания", example = "OPEN")
    TaskType type,

    @Schema(description = "Тип открытого задания", example = "CODE")
    OpenTaskKind openTaskKind,

    @Schema(description = "Статус задания", example = "DRAFT")
    TaskStatus status,

    @Schema(description = "Максимальный балл", example = "100")
    Integer maxScore,

    @Schema(description = "Дата создания задания", example = "2026-06-08T15:20:00Z")
    Instant createdAt,

    @Schema(description = "Дата публикации задания", example = "2026-06-08T15:30:00Z")
    Instant publishedAt,

    @Schema(description = "Дата архивации задания", example = "2026-06-08T16:00:00Z")
    Instant archivedAt
) {

  public static TaskShortResponse from(Task task) {
    return new TaskShortResponse(
        task.getId(),
        task.getTitle(),
        task.getShortDescription(),
        task.getType(),
        task.getOpenTaskKind(),
        task.getStatus(),
        task.getMaxScore(),
        task.getCreatedAt(),
        task.getPublishedAt(),
        task.getArchivedAt()
    );
  }
}
