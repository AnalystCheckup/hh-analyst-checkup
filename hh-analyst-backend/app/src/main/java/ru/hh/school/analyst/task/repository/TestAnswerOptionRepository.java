package ru.hh.school.analyst.task.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import ru.hh.school.analyst.task.entity.TestAnswerOption;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

@Repository
public interface TestAnswerOptionRepository extends JpaRepository<TestAnswerOption, Long> {

  List<TestAnswerOption> findAllByTaskId(Long taskId);

  Optional<TestAnswerOption> findByTaskIdAndIdAndDeletedAtIsNull(Long taskId, Long id);

  List<TestAnswerOption> findAllByTaskIdAndIdInAndDeletedAtIsNull(Long taskId, Collection<Long> ids);
}
