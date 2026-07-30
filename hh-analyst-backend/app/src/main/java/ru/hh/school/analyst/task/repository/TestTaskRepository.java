package ru.hh.school.analyst.task.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;
import ru.hh.school.analyst.task.entity.TestTask;
import ru.hh.school.analyst.task.entity.TaskStatus;

import java.util.List;

@Repository
public interface TestTaskRepository extends JpaRepository<TestTask, Long>, JpaSpecificationExecutor<TestTask> {

  boolean existsByTitleAndStatus(String title, TaskStatus status);

  List<TestTask> findAllByStatus(TaskStatus status);
}
