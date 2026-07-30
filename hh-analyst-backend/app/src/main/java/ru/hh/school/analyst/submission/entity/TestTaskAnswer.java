package ru.hh.school.analyst.submission.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.JoinTable;
import jakarta.persistence.ManyToMany;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;
import ru.hh.school.analyst.assignment.entity.TestTaskAssignment;
import ru.hh.school.analyst.task.entity.TestAnswerOption;

import java.time.Instant;
import java.util.Collections;
import java.util.HashSet;
import java.util.Set;

@Entity
@Table(name = "test_task_answer")
public class TestTaskAnswer {

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @OneToOne(fetch = FetchType.LAZY, optional = false)
  @JoinColumn(name = "test_task_assignment_id", nullable = false, unique = true)
  private TestTaskAssignment testTaskAssignment;

  @ManyToMany(fetch = FetchType.LAZY)
  @JoinTable(name = "test_task_answer_selected_option",
      joinColumns = @JoinColumn(name = "test_task_answer_id", nullable = false),
      inverseJoinColumns = @JoinColumn(name = "test_answer_option_id", nullable = false)
  )
  private Set<TestAnswerOption> selectedOptions = new HashSet<>();

  @Column(name = "score")
  private Integer score;

  @CreationTimestamp
  @Column(name = "created_at", nullable = false, updatable = false)
  private Instant createdAt;

  @UpdateTimestamp
  @Column(name = "updated_at", nullable = false)
  private Instant updatedAt;

  protected TestTaskAnswer() {
  }

  public TestTaskAnswer(TestTaskAssignment testTaskAssignment) {
    this.testTaskAssignment = testTaskAssignment;
  }

  public void replaceSelectedOptions(Set<TestAnswerOption> selectedOptions) {
    this.selectedOptions.clear();
    this.selectedOptions.addAll(selectedOptions);
  }

  public void assignScore(Integer score) {
    this.score = score;
  }

  public Long getId() {
    return id;
  }

  public TestTaskAssignment getTestTaskAssignment() {
    return testTaskAssignment;
  }

  public Set<TestAnswerOption> getSelectedOptions() {
    return Collections.unmodifiableSet(selectedOptions);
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
}
