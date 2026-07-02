package ru.hh.school.analyst.task.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;
import ru.hh.school.analyst.task.entity.OpenTask;

@Repository
public interface OpenTaskRepository extends JpaRepository<OpenTask, Long>, JpaSpecificationExecutor<OpenTask> {
}
