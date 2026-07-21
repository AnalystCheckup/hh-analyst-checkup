package ru.hh.school.analyst.task.util;

import org.springframework.data.jpa.domain.Specification;
import ru.hh.school.analyst.task.entity.TestTask;

public final class TestTaskSpecifications {

  private TestTaskSpecifications() {
  }

  public static Specification<TestTask> hasScoreFrom(Integer score) {
    return (root, query, criteriaBuilder) -> {
      if (score == null) {
        return criteriaBuilder.conjunction();
      }

      return criteriaBuilder.greaterThanOrEqualTo(root.get("score"), score);
    };
  }

  public static Specification<TestTask> isMultiple(Boolean isMultiple) {
    return (root, query, criteriaBuilder) -> {
      if (isMultiple == null) {
        return criteriaBuilder.conjunction();
      }
      
      return criteriaBuilder.equal(root.get("isMultiple"), isMultiple);
    };
  }
}
