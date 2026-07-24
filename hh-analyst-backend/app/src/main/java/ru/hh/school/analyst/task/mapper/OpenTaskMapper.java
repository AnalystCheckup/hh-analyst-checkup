package ru.hh.school.analyst.task.mapper;

import org.springframework.stereotype.Component;
import ru.hh.school.analyst.storage.entity.File;
import ru.hh.school.analyst.storage.mapper.FileMapper;
import ru.hh.school.analyst.task.dto.openTask.CandidateOpenTaskResponse;
import ru.hh.school.analyst.task.entity.OpenTask;

import java.util.List;

@Component
public class OpenTaskMapper {
  private final FileMapper fileMapper;

  public OpenTaskMapper(FileMapper fileMapper) {
    this.fileMapper = fileMapper;
  }

  public CandidateOpenTaskResponse toResponseForCandidate(OpenTask openTask, List<File> files) {
    return new CandidateOpenTaskResponse(
        openTask.getId(),
        openTask.getTitle(),
        openTask.getConditionText(),
        openTask.getWithCoding(),
        openTask.getMaxScore(),
        files.stream().map(fileMapper::toResponse).toList()
    );
  }
}
