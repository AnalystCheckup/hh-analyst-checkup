package ru.hh.school.analyst.task.util;

import org.springframework.data.jpa.domain.Specification;
import org.springframework.util.StringUtils;
import ru.hh.school.analyst.task.entity.OpenTask;
import ru.hh.school.analyst.task.entity.TaskStatus;

import java.util.Locale;

public final class OpenTaskSpecifications {

  private OpenTaskSpecifications() {
  }

  public static Specification<OpenTask> titleContains(String title) {
    return (root, query, criteriaBuilder) -> {
      if (!StringUtils.hasText(title)) {
        return criteriaBuilder.conjunction();
      }

      String normalizedTitle = title.trim().toLowerCase(Locale.ROOT);

      return criteriaBuilder.like(
          criteriaBuilder.lower(root.get("title")),
          "%" + normalizedTitle + "%"
      );
    };
  }

  public static Specification<OpenTask> hasStatus(TaskStatus status) {
    return (root, query, criteriaBuilder) -> {
      if (status == null) {
        return criteriaBuilder.conjunction();
      }

      return criteriaBuilder.equal(root.get("status"), status);
    };
  }

  public static Specification<OpenTask> hasMinimumScore(Integer minScore) {
    return (root, query, criteriaBuilder) -> {
      if (minScore == null) {
        return criteriaBuilder.conjunction();
      }

      return criteriaBuilder.greaterThanOrEqualTo(
          root.get("maxScore"),
          minScore
      );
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
