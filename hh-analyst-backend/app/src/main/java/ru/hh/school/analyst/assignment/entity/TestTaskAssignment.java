package ru.hh.school.analyst.assignment.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;
import org.hibernate.annotations.CreationTimestamp;
import ru.hh.school.analyst.submission.entity.TestTaskAnswer;
import ru.hh.school.analyst.task.entity.TestTask;

import java.time.Instant;

@Entity
@Table(name = "test_task_assignment")
public class TestTaskAssignment {
  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @ManyToOne(fetch = FetchType.LAZY, optional = false)
  @JoinColumn(name = "test_assignment_id", nullable = false)
  private TestAssignment testAssignment;

  @OneToOne(mappedBy = "testTaskAssignment", fetch = FetchType.LAZY)
  private TestTaskAnswer answer;

  @ManyToOne(fetch = FetchType.LAZY, optional = false)
  @JoinColumn(name = "test_task_id", nullable = false)
  private TestTask testTask;

  @CreationTimestamp
  @Column(name = "created_at", nullable = false, updatable = false)
  private Instant createdAt;

  public TestTaskAssignment() {
  }

  public TestTaskAssignment(TestAssignment testAssignment, TestTask testTask) {
    this.testAssignment = testAssignment;
    this.testTask = testTask;
  }

  public Long getId() {
    return id;
  }

  public TestAssignment getTestAssignment() {
    return testAssignment;
  }

  public TestTask getTestTask() {
    return testTask;
  }

  public TestTaskAnswer getAnswer() {
    return answer;
  }

  public Instant getCreatedAt() {
    return createdAt;
  }
}
