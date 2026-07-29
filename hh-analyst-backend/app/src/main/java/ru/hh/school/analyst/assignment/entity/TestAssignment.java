package ru.hh.school.analyst.assignment.entity;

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
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;
import org.hibernate.annotations.CreationTimestamp;
import ru.hh.school.analyst.candidate.entity.User;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "test_assignment")
public class TestAssignment {
  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @ManyToOne(fetch = FetchType.LAZY, optional = false)
  @JoinColumn(name = "account_user_id", nullable = false)
  private User accountUser;

  @OneToMany(mappedBy = "testAssignment", fetch = FetchType.LAZY)
  private List<TestTaskAssignment> tasks = new ArrayList<>();

  @Enumerated(EnumType.STRING)
  @Column(name = "status", nullable = false, length = 32)
  private TestAssignmentStatus status = TestAssignmentStatus.ASSIGNED;

  @Column(name = "duration_minutes", nullable = false)
  private Integer durationMinutes;

  @Column(name = "started_at")
  private Instant startedAt;

  @Column(name = "expires_at")
  private Instant expiresAt;

  @CreationTimestamp
  @Column(name = "created_at", nullable = false, updatable = false)
  private Instant createdAt;

  public TestAssignment() {
  }

  public TestAssignment(User accountUser, Integer durationMinutes) {
    this.accountUser = accountUser;
    this.durationMinutes = durationMinutes;
  }

  public void finish() {
    this.status = TestAssignmentStatus.FINISHED;
  }

  public void start() {
    this.startedAt = Instant.now();
    this.expiresAt = Instant.now().plusSeconds(durationMinutes * 60);
    this.status = TestAssignmentStatus.IN_PROGRESS;
  }

  public Long getId() {
    return id;
  }

  public User getAccountUser() {
    return accountUser;
  }

  public List<TestTaskAssignment> getTasks() {
    return tasks;
  }

  public TestAssignmentStatus getStatus() {
    return status;
  }

  public Integer getDurationMinutes() {
    return durationMinutes;
  }

  public Instant getStartedAt() {
    return startedAt;
  }

  public Instant getExpiresAt() {
    return expiresAt;
  }

  public Instant getCreatedAt() {
    return createdAt;
  }
}
