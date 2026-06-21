package ru.hh.school.analyst.submission.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Enumerated;
import jakarta.persistence.EnumType;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;
import ru.hh.school.analyst.candidate.entity.User;
import ru.hh.school.analyst.storage.entity.File;
import ru.hh.school.analyst.task.entity.OpenTask;

import java.time.Instant;

@Entity
@Table(name = "open_task_answer")
public class OpenTaskAnswer {
  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @ManyToOne(fetch = FetchType.LAZY, optional = false)
  @JoinColumn(name = "open_task_id", nullable = false)
  private OpenTask openTask;

  @ManyToOne(fetch = FetchType.LAZY, optional = false)
  @JoinColumn(name = "account_user_id", nullable = false)
  private User accountUser;

  @OneToOne(fetch = FetchType.LAZY)
  @JoinColumn(name = "file_id", nullable = false)
  private File file;

  @Enumerated(EnumType.STRING)
  @Column(name = "status", nullable = false, length = 20)
  private AnswerStatus status = AnswerStatus.DRAFT;

  @CreationTimestamp
  @Column(name = "created_at", nullable = false, updatable = false)
  private Instant createdAt;

  @UpdateTimestamp
  @Column(name = "updated_at", nullable = false)
  private Instant updatedAt;

  @Column(name = "submitted_at")
  private Instant submittedAt;

  public OpenTaskAnswer(OpenTask openTask, User accountUser, File file) {
    this.openTask = openTask;
    this.accountUser = accountUser;
    this.file = file;
  }

  public OpenTaskAnswer() {

  }

  public void submit() {
    this.status = AnswerStatus.SUBMITTED;
    this.submittedAt = Instant.now();
  }

  public void delete() {
    this.status = AnswerStatus.DELETED;
  }

  public Long getId() {
    return id;
  }

  public User getAccountUser() {
    return accountUser;
  }

  public void setAccountUser(User accountUser) {
    this.accountUser = accountUser;
  }

  public OpenTask getOpenTask() {
    return openTask;
  }

  public void setOpenTask(OpenTask openTask) {
    this.openTask = openTask;
  }

  public File getFile() {
    return file;
  }

  public void setFile(File file) {
    this.file = file;
  }

  public AnswerStatus getStatus() {
    return status;
  }

  public Instant getCreatedAt() {
    return createdAt;
  }

  public Instant getUpdatedAt() {
    return updatedAt;
  }

  public Instant getSubmittedAt() {
    return submittedAt;
  }
}
