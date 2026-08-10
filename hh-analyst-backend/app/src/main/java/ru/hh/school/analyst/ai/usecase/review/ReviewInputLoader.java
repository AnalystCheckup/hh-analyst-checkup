package ru.hh.school.analyst.ai.usecase.review;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import ru.hh.school.analyst.ai.usecase.review.dto.ReviewInput;
import ru.hh.school.analyst.submission.entity.AnswerStatus;
import ru.hh.school.analyst.submission.entity.OpenTaskAnswer;
import ru.hh.school.analyst.submission.repository.OpenTaskAnswerRepository;
import ru.hh.school.analyst.task.entity.OpenTask;

import java.util.Optional;

/**
 * Собирает вход для проверки из базы.
 *
 * <p>Вынесен отдельным компонентом ради транзакции: связи между ответом, назначением и заданием
 * ленивые, и читать их нужно внутри одной короткой транзакции — но не той, в которой происходит
 * ожидание модели.
 */
@Service
public class ReviewInputLoader {

  private final OpenTaskAnswerRepository answerRepository;
  private final AnswerContentProvider contentProvider;

  public ReviewInputLoader(OpenTaskAnswerRepository answerRepository, AnswerContentProvider contentProvider) {
    this.answerRepository = answerRepository;
    this.contentProvider = contentProvider;
  }

  /**
   * @return пусто, если ответ ещё не сдан: до отправки содержимое может меняться, и оценивать
   *         черновик бессмысленно
   * @throws OpenTaskAnswerNotFoundException если ответа с таким идентификатором нет
   */
  @Transactional(readOnly = true)
  public Optional<ReviewInput> load(Long answerId) {
    OpenTaskAnswer answer = answerRepository.findById(answerId)
        .orElseThrow(() -> new OpenTaskAnswerNotFoundException(answerId));

    if (answer.getStatus() != AnswerStatus.SUBMITTED) {
      return Optional.empty();
    }

    OpenTask task = answer.getCandidateTaskAssignment().getOpenTask();

    return Optional.of(new ReviewInput(
        new ReviewInput.Trace(answer.getId(), task.getId(), answer.getSubmittedAt()),
        new ReviewInput.TaskContext(
            task.getTitle(),
            task.getConditionText(),
            task.getMarkingScheme(),
            task.getMaxScore(),
            task.getWithCoding(),
            contentProvider.attachmentsFor(task)),
        new ReviewInput.AnswerContext(contentProvider.blocksFor(answer))));
  }
}
