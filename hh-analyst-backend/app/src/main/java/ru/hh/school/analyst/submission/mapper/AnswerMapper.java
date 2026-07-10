package ru.hh.school.analyst.submission.mapper;

import org.springframework.stereotype.Component;
import ru.hh.school.analyst.storage.entity.File;
import ru.hh.school.analyst.storage.mapper.FileMapper;
import ru.hh.school.analyst.submission.dto.OpenTaskAnswerShortResponse;
import ru.hh.school.analyst.submission.entity.OpenTaskAnswer;
import ru.hh.school.analyst.submission.service.OpenTaskAnswerService;

import java.util.List;

@Component
public class AnswerMapper {
  private final FileMapper fileMapper;

  public AnswerMapper(FileMapper fileMapper) {
    this.fileMapper = fileMapper;
  }

  public OpenTaskAnswerShortResponse toShortResponse(OpenTaskAnswer answer, List<File> files) {
    return new OpenTaskAnswerShortResponse(
        answer.getId(),
        answer.getCandidateTaskAssignment().getId(),
        files.stream().map(fileMapper::toShortResponse).toList(),
        answer.getStatus(),
        answer.getCreatedAt(),
        answer.getUpdatedAt()
    );
  }
}
