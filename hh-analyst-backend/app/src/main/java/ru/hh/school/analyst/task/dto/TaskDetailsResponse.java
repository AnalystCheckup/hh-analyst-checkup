package ru.hh.school.analyst.task.dto;

import ru.hh.school.analyst.task.entity.Task;
import ru.hh.school.analyst.task.entity.TaskStatus;
import ru.hh.school.analyst.task.entity.TaskType;

import java.math.BigDecimal;
import java.time.Instant;

public record TaskDetailsResponse(
    Long id,
    String title,
    String shortDescription,
    String conditionText,
    TaskType type,
    TaskStatus status,
    BigDecimal maxScore,
    String markingScheme,
    Instant createdAt,
    Instant updatedAt,
    Instant publishedAt,
    Instant archivedAt
) {

  public static TaskDetailsResponse from(Task task) {
    return new TaskDetailsResponse(
        task.getId(),
        task.getTitle(),
        task.getShortDescription(),
        task.getConditionText(),
        task.getType(),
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