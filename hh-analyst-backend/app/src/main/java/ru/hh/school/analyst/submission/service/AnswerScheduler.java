package ru.hh.school.analyst.submission.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.scheduling.TaskScheduler;
import org.springframework.stereotype.Service;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;
import ru.hh.school.analyst.candidate.dto.UserSnapshot;
import ru.hh.school.analyst.candidate.entity.Role;
import ru.hh.school.analyst.candidate.entity.User;
import ru.hh.school.analyst.candidate.exception.ProfileIsNotCompletedException;
import ru.hh.school.analyst.candidate.mapper.UserMapper;
import ru.hh.school.analyst.candidate.repository.UserRepository;
import ru.hh.school.analyst.review.service.TestReviewService;
import ru.hh.school.analyst.submission.dto.AssignmentEvent;
import ru.hh.school.analyst.submission.exception.AnswersAlreadySubmittedException;
import ru.hh.school.analyst.submission.exception.BusinessRuleSubmissionViolationException;
import ru.hh.school.analyst.submission.exception.DraftAnswerNotFoundException;

import java.time.Instant;
import java.util.List;

@Service
public class AnswerScheduler {
  private static final Logger log = LoggerFactory.getLogger(AnswerScheduler.class);
  private final TaskScheduler taskScheduler;
  private final OpenTaskAnswerService openTaskAnswerService;
  private final TestReviewService testReviewService;
  private final UserRepository userRepository;
  private final UserMapper userMapper;

  public AnswerScheduler(TaskScheduler taskScheduler, OpenTaskAnswerService openTaskAnswerService,
                         TestReviewService testReviewService,
                         UserRepository userRepository, UserMapper userMapper) {
    this.taskScheduler = taskScheduler;
    this.openTaskAnswerService = openTaskAnswerService;
    this.testReviewService = testReviewService;
    this.userRepository = userRepository;
    this.userMapper = userMapper;
  }

  @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
  public void onAssignment(AssignmentEvent event) {
    if (event.user().role() != Role.CANDIDATE ||
        event.user().tokenExpiresAt() == null ||
        event.user().tokenExpiresAt().isBefore(Instant.now())) {
      return;
    }
    schedule(event.user());
  }

  @EventListener(ApplicationReadyEvent.class)
  public void init() {
    List<User> candidates = userRepository.findAllByRole(Role.CANDIDATE);
    for (User candidate : candidates) {
      if (candidate.getTokenExpiresAt() == null) {
        continue;
      }

      if (candidate.getTokenExpiresAt().isBefore(Instant.now())) {
        submit(candidate.getId());
      } else {
        schedule(userMapper.toSnapshot(candidate));
      }
    }
  }

  private void schedule(UserSnapshot candidate) {
    taskScheduler.schedule(() -> submit(candidate.userId()), candidate.tokenExpiresAt());
  }

  private void submit(Long candidateId) {
    try {
      openTaskAnswerService.submitAllAnswers(candidateId);
    } catch (DraftAnswerNotFoundException exception) {
      log.atInfo().addKeyValue("CandidateId", candidateId).log(exception.getMessage());
    } catch (ProfileIsNotCompletedException exception) {
      log.atInfo().addKeyValue("CandidateId", candidateId).log(exception.getMessage());
    } catch (AnswersAlreadySubmittedException exception) {
      log.atInfo().addKeyValue("CandidateId", candidateId).log(exception.getMessage());
    } catch (BusinessRuleSubmissionViolationException exception) {
      log.atError().addKeyValue("CandidateId", candidateId).log(exception.getMessage());
    }

    testReviewService.reviewTestsByCandidate(candidateId);
  }
}
