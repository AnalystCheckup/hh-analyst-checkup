package ru.hh.school.analyst.task.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;
import ru.hh.school.analyst.task.entity.OpenTask;
import ru.hh.school.analyst.task.entity.TaskStatus;

import java.util.List;

@Repository
public interface OpenTaskRepository extends JpaRepository<OpenTask, Long>, JpaSpecificationExecutor<OpenTask> {

    List<OpenTask> findAllByStatus(TaskStatus status);
}
