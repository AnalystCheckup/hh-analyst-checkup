package ru.hh.school.analyst.storage.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import ru.hh.school.analyst.storage.entity.TaskFile;

@Repository
public interface TaskFileRepository extends JpaRepository<TaskFile, Long> {
}
