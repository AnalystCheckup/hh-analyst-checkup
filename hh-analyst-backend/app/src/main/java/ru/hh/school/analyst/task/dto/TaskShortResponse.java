package ru.hh.school.analyst.task.dto;

import ru.hh.school.analyst.task.entity.Task;
import ru.hh.school.analyst.task.entity.TaskStatus;
import ru.hh.school.analyst.task.entity.TaskType;

import java.math.BigDecimal;
import java.time.Instant;

public record TaskShortResponse(
    Long id,
    String title,
    String shortDescription,
    TaskType type,
    TaskStatus status,
    BigDecimal maxScore,
    Instant createdAt,
    Instant publishedAt,
    Instant archivedAt
) {

  public static TaskShortResponse from(Task task) {
    return new TaskShortResponse(
        task.getId(),
        task.getTitle(),
        task.getShortDescription(),
        task.getType(),
        task.getStatus(),
        task.getMaxScore(),
        task.getCreatedAt(),
        task.getPublishedAt(),
        task.getArchivedAt()
    );
  }
}