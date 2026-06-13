package ru.hh.school.analyst.task.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import ru.hh.school.analyst.task.entity.Task;
import ru.hh.school.analyst.task.entity.TaskStatus;

import java.util.List;

@Repository
public interface TaskRepository extends JpaRepository<Task, Long> {

  List<Task> findAllByStatusOrderByCreatedAtDesc(TaskStatus status);

  List<Task> findAllByOrderByCreatedAtDesc();
}
