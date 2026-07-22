package ru.hh.school.analyst.review.service;

import ru.hh.school.analyst.storage.dto.FileShortResponse;

import java.util.Collection;
import java.util.List;
import java.util.Map;

public interface OpenTaskReviewFileProvider {

  Map<Long, List<FileShortResponse>> getTaskFilesByTaskIds(Collection<Long> taskIds);

  Map<Long, List<FileShortResponse>> getAnswerFilesByAnswerIds(Collection<Long> answerIds);
}
