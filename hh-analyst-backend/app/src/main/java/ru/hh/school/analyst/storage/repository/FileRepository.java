package ru.hh.school.analyst.storage.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import ru.hh.school.analyst.storage.entity.EntityType;
import ru.hh.school.analyst.storage.entity.File;

import java.util.List;
import java.util.Optional;

@Repository
public interface FileRepository extends JpaRepository<File, Long> {

    List<File> findAllByEntityTypeAndEntityIdOrderByUploadedAtAsc(EntityType entityType, Long entityId);

    Optional<File> findByIdAndEntityTypeAndEntityId(Long id, EntityType entityType, Long entityId);
}
