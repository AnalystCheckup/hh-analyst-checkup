package ru.hh.school.analyst.task.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.Instant;

@Entity
@Table(name = "task")
public class Task {

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @Column(name = "title", nullable = false, length = 255)
  private String title;

  @Column(name = "short_description", nullable = false, length = 1000)
  private String shortDescription;

  @Column(name = "condition_text", nullable = false, columnDefinition = "text")
  private String conditionText;

  @Enumerated(EnumType.STRING)
  @Column(name = "type", nullable = false, length = 50)
  private TaskType type;

  @Enumerated(EnumType.STRING)
  @Column(name = "open_task_kind", length = 50)
  private OpenTaskKind openTaskKind;

  @Enumerated(EnumType.STRING)
  @Column(name = "status", nullable = false, length = 50)
  private TaskStatus status;

  @Column(name = "max_score", nullable = false)
  private Integer maxScore;

  @Column(name = "marking_scheme", nullable = false, columnDefinition = "text")
  private String markingScheme;

  @CreationTimestamp
  @Column(name = "created_at", nullable = false, updatable = false)
  private Instant createdAt;

  @UpdateTimestamp
  @Column(name = "updated_at", nullable = false)
  private Instant updatedAt;

  @Column(name = "published_at")
  private Instant publishedAt;

  @Column(name = "archived_at")
  private Instant archivedAt;

  protected Task() {
  }

  public Task(
      String title,
      String shortDescription,
      String conditionText,
      OpenTaskKind openTaskKind,
      Integer maxScore,
      String markingScheme
  ) {
    this.title = title;
    this.shortDescription = shortDescription;
    this.conditionText = conditionText;
    this.openTaskKind = openTaskKind;
    this.maxScore = maxScore;
    this.markingScheme = markingScheme;
    this.type = TaskType.OPEN;
    this.status = TaskStatus.DRAFT;
  }

  @PrePersist
  void onCreate() {
    if (this.type == null) {
      this.type = TaskType.OPEN;
    }

    if (this.status == null) {
      this.status = TaskStatus.DRAFT;
    }
  }

  public void updateDraft(
      String title,
      String shortDescription,
      String conditionText,
      OpenTaskKind openTaskKind,
      Integer maxScore,
      String markingScheme
  ) {
    this.title = title;
    this.shortDescription = shortDescription;
    this.conditionText = conditionText;
    this.openTaskKind = openTaskKind;
    this.maxScore = maxScore;
    this.markingScheme = markingScheme;
  }

  public void publish() {
    this.status = TaskStatus.PUBLISHED;
    this.publishedAt = Instant.now();
  }

  public void archive() {
    this.status = TaskStatus.ARCHIVED;
    this.archivedAt = Instant.now();
  }

  public boolean isDraft() {
    return TaskStatus.DRAFT.equals(this.status);
  }

  public boolean isPublished() {
    return TaskStatus.PUBLISHED.equals(this.status);
  }

  public boolean isArchived() {
    return TaskStatus.ARCHIVED.equals(this.status);
  }

  public Long getId() {
    return id;
  }

  public String getTitle() {
    return title;
  }

  public String getShortDescription() {
    return shortDescription;
  }

  public String getConditionText() {
    return conditionText;
  }

  public TaskType getType() {
    return type;
  }

  public OpenTaskKind getOpenTaskKind() {
    return openTaskKind;
  }

  public TaskStatus getStatus() {
    return status;
  }

  public Integer getMaxScore() {
    return maxScore;
  }

  public String getMarkingScheme() {
    return markingScheme;
  }

  public Instant getCreatedAt() {
    return createdAt;
  }

  public Instant getUpdatedAt() {
    return updatedAt;
  }

  public Instant getPublishedAt() {
    return publishedAt;
  }

  public Instant getArchivedAt() {
    return archivedAt;
  }
}
