package ru.hh.school.analyst.task.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import ru.hh.school.analyst.task.entity.OpenTask;
import ru.hh.school.analyst.task.entity.TaskStatus;

import java.time.Instant;

@Schema(description = "Краткая информация об открытом задании для списка")
public record OpenTaskShortResponse(

    @Schema(description = "Идентификатор открытого задания", example = "67")
    Long id,

    @Schema(description = "Название открытого задания", example = "Dataset analysis task")
    String title,

    @Schema(description = "Краткое описание открытого задания", example = "Analyze the dataset and prepare conclusions")
    String shortDescription,

    @Schema(description = "Признак открытого задания с кодом", example = "true")
    Boolean withCoding,

    @Schema(description = "Статус открытого задания", example = "DRAFT")
    TaskStatus status,

    @Schema(description = "Максимальный балл", example = "100")
    Integer maxScore,

    @Schema(description = "Дата создания открытого задания", example = "2026-06-08T15:20:00Z")
    Instant createdAt,

    @Schema(description = "Дата публикации открытого задания", example = "2026-06-08T15:30:00Z")
    Instant publishedAt,

    @Schema(description = "Дата архивации открытого задания", example = "2026-06-08T16:00:00Z")
    Instant archivedAt
) {

  public static OpenTaskShortResponse from(OpenTask openTask) {
    return new OpenTaskShortResponse(
        openTask.getId(),
        openTask.getTitle(),
        openTask.getShortDescription(),
        openTask.getWithCoding(),
        openTask.getStatus(),
        openTask.getMaxScore(),
        openTask.getCreatedAt(),
        openTask.getPublishedAt(),
        openTask.getArchivedAt()
    );
  }
}
