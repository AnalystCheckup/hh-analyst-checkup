package ru.hh.school.analyst.review.entity;

import jakarta.persistence.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;
import ru.hh.school.analyst.candidate.entity.User;
import ru.hh.school.analyst.submission.entity.OpenTaskAnswer;

import java.time.Instant;

@Entity
@Table(name = "open_task_review")
public class OpenTaskReview {

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @OneToOne(fetch = FetchType.LAZY, optional = false)
  @JoinColumn(name = "open_task_answer_id", nullable = false, unique = true)
  private OpenTaskAnswer openTaskAnswer;

  @ManyToOne(fetch = FetchType.LAZY, optional = false)
  @JoinColumn(name = "reviewer_id", nullable = false)
  private User reviewer;

  @Column(name = "score", nullable = false)
  private Integer score;

  @Column(name = "comment", columnDefinition = "text")
  private String comment;

  @Column(name = "reviewed_at", nullable = false)
  private Instant reviewedAt;

  @CreationTimestamp
  @Column(name = "created_at", nullable = false, updatable = false)
  private Instant createdAt;

  @UpdateTimestamp
  @Column(name = "updated_at", nullable = false)
  private Instant updatedAt;

  protected OpenTaskReview() {
  }

  public OpenTaskReview(OpenTaskAnswer openTaskAnswer, User reviewer, Integer score, String comment) {
    this.openTaskAnswer = openTaskAnswer;
    this.reviewer = reviewer;
    this.score = score;
    this.comment = comment;
    this.reviewedAt = Instant.now();
  }

  public void update(User reviewer, Integer score, String comment) {
    this.reviewer = reviewer;
    this.score = score;
    this.comment = comment;
    this.reviewedAt = Instant.now();
  }

  public Long getId() {
    return id;
  }

  public OpenTaskAnswer getOpenTaskAnswer() {
    return openTaskAnswer;
  }

  public User getReviewer() {
    return reviewer;
  }

  public Integer getScore() {
    return score;
  }

  public String getComment() {
    return comment;
  }

  public Instant getReviewedAt() {
    return reviewedAt;
  }

  public Instant getCreatedAt() {
    return createdAt;
  }

  public Instant getUpdatedAt() {
    return updatedAt;
  }
}
