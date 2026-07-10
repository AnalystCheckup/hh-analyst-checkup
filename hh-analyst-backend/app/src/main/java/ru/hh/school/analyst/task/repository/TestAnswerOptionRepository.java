package ru.hh.school.analyst.task.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import ru.hh.school.analyst.task.entity.TestAnswerOption;

import java.util.List;

@Repository
public interface TestAnswerOptionRepository extends JpaRepository<TestAnswerOption, Long> {

  List<TestAnswerOption> findAllByTaskId(Long taskId);

  List<TestAnswerOption> findAllByTaskIdAndDeletedAtIsNull(Long taskId);

  Long countByTaskIdAndCorrectTrueAndDeletedAtIsNull(Long taskId);
}
