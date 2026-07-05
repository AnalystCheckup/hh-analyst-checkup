package ru.hh.school.analyst.review.service;

import ru.hh.school.analyst.storage.dto.FileShortResponse;

import java.util.Collection;
import java.util.List;
import java.util.Map;

// TODO: Заглушка файлов
public interface OpenTaskAnswerFileProvider {

  Map<Long, List<FileShortResponse>> getFilesByAnswerIds(
      Collection<Long> answerIds
  );
}
