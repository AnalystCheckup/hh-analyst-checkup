package ru.hh.school.analyst.assignment.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import org.hibernate.annotations.CreationTimestamp;
import ru.hh.school.analyst.candidate.entity.User;
import ru.hh.school.analyst.task.entity.OpenTask;

import java.time.Instant;

@Entity
@Table(
    name = "candidate_task_assignment",
    uniqueConstraints = @UniqueConstraint(name = "uq_candidate_task", columnNames = {"account_user_id", "open_task_id"})
)
public class CandidateTaskAssignment {

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @ManyToOne(fetch = FetchType.LAZY, optional = false)
  @JoinColumn(name = "account_user_id", nullable = false)
  private User accountUser;

  @ManyToOne(fetch = FetchType.LAZY, optional = false)
  @JoinColumn(name = "open_task_id", nullable = false)
  private OpenTask openTask;

  @CreationTimestamp
  @Column(name = "created_at", nullable = false, updatable = false)
  private Instant createdAt;

  public CandidateTaskAssignment() {
  }

  public CandidateTaskAssignment(User accountUser, OpenTask openTask) {
    this.accountUser = accountUser;
    this.openTask = openTask;
  }

  public Long getId() {
    return id;
  }

  public User getAccountUser() {
    return accountUser;
  }

  public OpenTask getOpenTask() {
    return openTask;
  }

  public Instant getCreatedAt() {
    return createdAt;
  }
}
