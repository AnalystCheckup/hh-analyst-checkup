package ru.hh.school.analyst.review.entity;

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
  @JoinColumn(name = "open_task_answer_id", unique = true, nullable = false)
  private OpenTaskAnswer answer;

  @ManyToOne(fetch = FetchType.LAZY, optional = false)
  @JoinColumn(name = "reviewer_id", nullable = false)
  private User reviewer;

  @Column(name = "score", nullable = false)
  private Integer score;

  @Column(name = "comment")
  private String comment;

  @Column(name = "reviewed_at", nullable = false)
  private Instant reviewedAt;

  @CreationTimestamp
  private Instant createdAt;

  @UpdateTimestamp
  private Instant updatedAt;

  public OpenTaskReview() {
  }

  public Long getId() {
    return id;
  }

  public OpenTaskAnswer getAnswer() {
    return answer;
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

  public Instant getUpdatedAt() {
    return updatedAt;
  }

  public Instant getReviewedAt() {
    return reviewedAt;
  }

  public Instant getCreatedAt() {
    return createdAt;
  }

  public void setAnswer(OpenTaskAnswer answer) {
    this.answer = answer;
  }

  public void setReviewer(User reviewer) {
    this.reviewer = reviewer;
  }

  public void setScore(Integer score) {
    this.score = score;
  }

  public void setComment(String comment) {
    this.comment = comment;
  }

  public void setReviewedAt(Instant reviewedAt) {
    this.reviewedAt = reviewedAt;
  }

  public void setCreatedAt(Instant createdAt) {
    this.createdAt = createdAt;
  }

  public void setUpdatedAt(Instant updatedAt) {
    this.updatedAt = updatedAt;
  }
}
