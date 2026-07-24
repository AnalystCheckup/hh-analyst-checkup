package ru.hh.school.analyst.task.util;

import org.springframework.data.jpa.domain.Specification;
import ru.hh.school.analyst.task.entity.OpenTask;

public final class OpenTaskSpecifications {

  private OpenTaskSpecifications() {
  }

  public static Specification<OpenTask> hasMaxScoreFrom(Integer maxScoreFrom) {
    return (root, query, criteriaBuilder) -> {
      if (maxScoreFrom == null) {
        return criteriaBuilder.conjunction();
      }

      return criteriaBuilder.greaterThanOrEqualTo(root.get("maxScore"), maxScoreFrom);
    };
  }

  public static Specification<OpenTask> hasCoding(Boolean withCoding) {
    return (root, query, criteriaBuilder) -> {
      if (withCoding == null) {
        return criteriaBuilder.conjunction();
      }

      return criteriaBuilder.equal(root.get("withCoding"), withCoding);
    };
  }
}
