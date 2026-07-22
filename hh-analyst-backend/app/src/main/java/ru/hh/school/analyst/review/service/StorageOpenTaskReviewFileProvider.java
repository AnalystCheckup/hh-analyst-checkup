package ru.hh.school.analyst.review.service;

import org.springframework.stereotype.Component;
import ru.hh.school.analyst.storage.dto.FileShortResponse;
import ru.hh.school.analyst.storage.entity.File;
import ru.hh.school.analyst.storage.entity.FileEntityType;
import ru.hh.school.analyst.storage.mapper.FileMapper;
import ru.hh.school.analyst.storage.repository.FileRepository;

import java.util.Collection;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Component
public class StorageOpenTaskReviewFileProvider implements OpenTaskReviewFileProvider {

  private final FileRepository fileRepository;
  private final FileMapper fileMapper;

  public StorageOpenTaskReviewFileProvider(FileRepository fileRepository, FileMapper fileMapper) {
    this.fileRepository = fileRepository;
    this.fileMapper = fileMapper;
  }

  @Override
  public Map<Long, List<FileShortResponse>> getTaskFilesByTaskIds(Collection<Long> taskIds) {
    return getFilesByEntityIds(FileEntityType.TASK, taskIds);
  }

  @Override
  public Map<Long, List<FileShortResponse>> getAnswerFilesByAnswerIds(Collection<Long> answerIds) {
    return getFilesByEntityIds(FileEntityType.SUBMISSION, answerIds);
  }

  private Map<Long, List<FileShortResponse>> getFilesByEntityIds(FileEntityType entityType, Collection<Long> entityIds) {
    if (entityIds == null || entityIds.isEmpty()) {
      return Map.of();
    }

    return fileRepository
        .findAllByEntityTypeAndEntityIdInOrderByEntityIdAscUploadedAtAsc(entityType, entityIds)
        .stream()
        .collect(Collectors.groupingBy(
            File::getEntityId,
            Collectors.mapping(
                fileMapper::toShortResponse,
                Collectors.toList()
            )
        ));
  }
}
