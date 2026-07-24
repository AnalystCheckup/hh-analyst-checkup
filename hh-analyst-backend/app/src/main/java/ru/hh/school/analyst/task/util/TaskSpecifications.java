package ru.hh.school.analyst.task.util;

import org.springframework.data.jpa.domain.Specification;
import org.springframework.util.StringUtils;
import ru.hh.school.analyst.task.entity.TaskStatus;

import java.util.Locale;

public final class TaskSpecifications {

  private static final char LIKE_ESCAPE_CHARACTER = '\\';

  private TaskSpecifications() {
  }

  public static <T> Specification<T> titleContains(String title) {
    return (root, query, criteriaBuilder) -> {
      if (!StringUtils.hasText(title)) {
        return criteriaBuilder.conjunction();
      }

      String normalizedTitle = title.trim().toLowerCase(Locale.ROOT);
      String escapedTitle = escapeLikePattern(normalizedTitle);

      return criteriaBuilder.like(criteriaBuilder.lower(root.get("title")), "%" + escapedTitle + "%", LIKE_ESCAPE_CHARACTER);
    };
  }

  public static <T> Specification<T> hasStatus(TaskStatus status) {
    return (root, query, criteriaBuilder) -> {
      if (status == null) {
        return criteriaBuilder.conjunction();
      }

      return criteriaBuilder.equal(root.get("status"), status);
    };
  }

  private static String escapeLikePattern(String value) {
    return value.replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_");
  }
}
