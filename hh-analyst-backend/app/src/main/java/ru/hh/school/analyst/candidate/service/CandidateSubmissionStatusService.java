package ru.hh.school.analyst.candidate.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import ru.hh.school.analyst.candidate.entity.Role;
import ru.hh.school.analyst.candidate.entity.SelectionResult;
import ru.hh.school.analyst.candidate.entity.User;
import ru.hh.school.analyst.candidate.exception.CandidateSelectionResultException;
import ru.hh.school.analyst.candidate.exception.UserNotFoundException;
import ru.hh.school.analyst.candidate.repository.UserRepository;

@Service
public class CandidateSubmissionStatusService {

  private static final Logger log = LoggerFactory.getLogger(CandidateSubmissionStatusService.class);

  private final UserRepository userRepository;

  public CandidateSubmissionStatusService(UserRepository userRepository) {
    this.userRepository = userRepository;
  }

  @Transactional(readOnly = true)
  public void validateCanSubmit(Long candidateId) {
    User candidate = userRepository.findById(candidateId)
        .orElseThrow(() -> new UserNotFoundException("User not found"));

    if (candidate.getRole() != Role.CANDIDATE) {
      throw new CandidateSelectionResultException("Only candidate can submit answers");
    }

    if (candidate.getSelectionResult() != SelectionResult.NOT_SUBMITTED) {
      throw new CandidateSelectionResultException("Candidate answers have already been submitted");
    }
  }


  @Transactional
  public void markPendingAfterSubmission(Long candidateId) {
    userRepository.acquireLock(candidateId);

    User candidate = userRepository.findById(candidateId)
        .orElseThrow(() -> new UserNotFoundException("User not found"));

    if (candidate.getRole() != Role.CANDIDATE) {
      return;
    }

    if (candidate.getSelectionResult() != SelectionResult.NOT_SUBMITTED) {
      return;
    }

    candidate.setSelectionResult(SelectionResult.PENDING);

    log.atInfo()
        .addKeyValue("candidateId", candidateId)
        .log("Candidate completed submission and moved to PENDING");
  }
}
