package ru.hh.school.analyst.review.service;

import org.springframework.stereotype.Component;
import ru.hh.school.analyst.storage.dto.FileShortResponse;

import java.util.Collection;
import java.util.List;
import java.util.Map;

// TODO: Заглушка файлов
@Component
public class NoOpOpenTaskAnswerFileProvider implements OpenTaskAnswerFileProvider {

  @Override
  public Map<Long, List<FileShortResponse>> getFilesByAnswerIds(Collection<Long> answerIds) {
    return Map.of();
  }
}
