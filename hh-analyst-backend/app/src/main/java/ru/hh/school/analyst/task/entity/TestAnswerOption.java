package ru.hh.school.analyst.task.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GenerationType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.Instant;

@Entity
@Table(name = "test_answer_option")
public class TestAnswerOption {
  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @ManyToOne(fetch = FetchType.LAZY, optional = false)
  @JoinColumn(name = "test_task_id", nullable = false)
  private TestTask task;

  @Column(name = "text", nullable = false)
  private String text;

  @Column(name = "is_correct", nullable = false)
  private boolean correct;

  @CreationTimestamp
  @Column(name = "created_at", nullable = false, updatable = false)
  private Instant createdAt;

  @UpdateTimestamp
  @Column(name = "updated_at", nullable = false)
  private Instant updatedAt;

  @Column(name = "deleted_at")
  private Instant deletedAt;

  public TestAnswerOption() {
  }

  public TestAnswerOption(TestTask task, String text, boolean correct) {
    this.task = task;
    this.text = text;
    this.correct = correct;
  }

  public void update(String text, boolean correct) {
    this.text = text;
    this.correct = correct;
  }

  public void delete() {
    this.deletedAt = Instant.now();
  }

  public boolean isDeleted() {
    return deletedAt != null;
  }

  public void markCorrect() {
    this.correct = true;
  }

  public void markIncorrect() {
    this.correct = false;
  }

  public Long getId() {
    return id;
  }

  public TestTask getTask() {
    return task;
  }

  public String getText() {
    return text;
  }

  public boolean isCorrect() {
    return correct;
  }

  public Instant getCreatedAt() {
    return createdAt;
  }

  public Instant getUpdatedAt() {
    return updatedAt;
  }

  public Instant getDeletedAt() {
    return deletedAt;
  }
}
