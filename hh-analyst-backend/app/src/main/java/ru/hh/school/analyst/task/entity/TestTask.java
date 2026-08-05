package ru.hh.school.analyst.task.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Enumerated;
import jakarta.persistence.EnumType;
import jakarta.persistence.FetchType;
import jakarta.persistence.GenerationType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.Id;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.SQLRestriction;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.Instant;
import java.util.ArrayList;
import java.util.Set;
import java.util.Collections;
import java.util.List;

@Entity
@Table(name = "test_task")
public class TestTask {

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @Column(name = "title", nullable = false, length = 255)
  private String title;

  @Enumerated(EnumType.STRING)
  @Column(name = "status", nullable = false, length = 50)
  private TaskStatus status = TaskStatus.DRAFT;

  @Column(name = "is_multiple", nullable = false)
  private boolean isMultiple = true;

  @Column(name = "score", nullable = false)
  private Integer score;

  @OneToMany(mappedBy = "task", fetch = FetchType.LAZY)
  @SQLRestriction("deleted_at IS NULL")
  private List<TestAnswerOption> answerOptions = new ArrayList<>();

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

  public TestTask() {
  }

  public TestTask(String title, boolean isMultiple, Integer score) {
    this.title = title;
    this.isMultiple = isMultiple;
    this.score = score;
  }

  public void publish() {
    this.status = TaskStatus.PUBLISHED;
    this.publishedAt = Instant.now();
  }

  public void archive() {
    this.status = TaskStatus.ARCHIVED;
    this.archivedAt = Instant.now();
  }

  public void updateDraft(String title, boolean isMultiple, Integer score) {
    this.title = title;
    this.isMultiple = isMultiple;
    this.score = score;
  }

  public void addAnswerOption(TestAnswerOption option) {
    answerOptions.add(option);
  }

  public void removeAnswerOption(TestAnswerOption option) {
    answerOptions.remove(option);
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

  public TaskStatus getStatus() {
    return status;
  }

  public boolean isMultiple() {
    return isMultiple;
  }

  public Integer getScore() {
    return score;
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

  public List<TestAnswerOption> getAnswerOptions() {
    return Collections.unmodifiableList(answerOptions);
  }
}
