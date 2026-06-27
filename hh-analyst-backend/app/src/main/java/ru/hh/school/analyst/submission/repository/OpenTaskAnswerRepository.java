package ru.hh.school.analyst.submission.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import ru.hh.school.analyst.submission.entity.AnswerStatus;
import ru.hh.school.analyst.submission.entity.OpenTaskAnswer;

import java.util.List;

@Repository
public interface OpenTaskAnswerRepository extends JpaRepository<OpenTaskAnswer, Long> {
  Integer countByOpenTaskIdAndAccountUserId(Long openTaskId, Long userId);

  @Query("""
    SELECT a FROM OpenTaskAnswer a
    WHERE (:userId IS NULL OR a.accountUser.id = :userId)
      AND (:openTaskId IS NULL OR a.openTask.id = :openTaskId)
      AND (:status IS NULL OR a.status = :status)
    """)
  List<OpenTaskAnswer> findByFilters(
      @Param("userId") Long userId,
      @Param("openTaskId") Long openTaskId,
      @Param("status") AnswerStatus status
  );
}
