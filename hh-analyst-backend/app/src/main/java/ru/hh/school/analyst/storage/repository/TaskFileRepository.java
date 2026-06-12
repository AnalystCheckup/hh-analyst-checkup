package ru.hh.school.analyst.storage.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import ru.hh.school.analyst.storage.entity.EntityType;
import ru.hh.school.analyst.storage.entity.TaskFile;

import java.util.List;
import java.util.Optional;

@Repository
public interface TaskFileRepository extends JpaRepository<TaskFile, Long> {

    List<TaskFile> findAllByEntityTypeAndEntityIdOrderByUploadedAtAsc(EntityType entityType, Long entityId);

    Optional<TaskFile> findByIdAndEntityTypeAndEntityId(Long id, EntityType entityType, Long entityId);
}
