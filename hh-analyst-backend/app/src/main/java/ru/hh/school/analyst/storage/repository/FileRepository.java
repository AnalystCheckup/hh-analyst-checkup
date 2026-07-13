package ru.hh.school.analyst.storage.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import ru.hh.school.analyst.storage.entity.FileEntityType;
import ru.hh.school.analyst.storage.entity.File;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

@Repository
public interface FileRepository extends JpaRepository<File, Long> {

    List<File> findAllByEntityTypeAndEntityIdOrderByUploadedAtAsc(FileEntityType entityType, Long entityId);

    List<File> findAllByEntityTypeAndEntityIdInOrderByEntityIdAscUploadedAtAsc(FileEntityType entityType, Collection<Long> entityIds);

    Optional<File> findByIdAndEntityTypeAndEntityId(Long id, FileEntityType entityType, Long entityId);
}
