package ru.hh.school.analyst.review.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;
import org.hibernate.annotations.CreationTimestamp;
import ru.hh.school.analyst.assignment.entity.TestAssignment;

import java.time.Instant;

@Entity
@Table(name = "test_review")
public class TestReview {

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @OneToOne
  @JoinColumn(name = "test_assignment_id", nullable = false)
  private TestAssignment testAssignment;

  @Column(name = "score", nullable = false)
  private Integer score;

  @CreationTimestamp
  @Column(name = "reviewed_at", nullable = false, updatable = false)
  private Instant reviewedAt;

  public TestReview(Integer score) {
    this.score = score;
  }

  public TestReview() {

  }

  public Long getId() {
    return id;
  }

  public TestAssignment getTestAssignment() {
    return testAssignment;
  }

  public void setTestAssignment(TestAssignment testAssignment) {
    this.testAssignment = testAssignment;
  }

  public Integer getScore() {
    return score;
  }

  public Instant getReviewedAt() {
    return reviewedAt;
  }
}
