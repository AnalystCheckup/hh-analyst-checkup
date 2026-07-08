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
public class StorageOpenTaskAnswerFileProvider implements OpenTaskAnswerFileProvider {

  private final FileRepository fileRepository;
  private final FileMapper fileMapper;

  public StorageOpenTaskAnswerFileProvider(FileRepository fileRepository, FileMapper fileMapper) {
    this.fileRepository = fileRepository;
    this.fileMapper = fileMapper;
  }

  @Override
  public Map<Long, List<FileShortResponse>> getFilesByAnswerIds(Collection<Long> answerIds) {
    if (answerIds == null || answerIds.isEmpty()) {
      return Map.of();
    }

    return fileRepository.findAllByEntityTypeAndEntityIdInOrderByEntityIdAscUploadedAtAsc(FileEntityType.SUBMISSION, answerIds)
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
