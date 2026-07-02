package ru.hh.school.analyst.dashboard.service;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import ru.hh.school.analyst.candidate.entity.Role;
import ru.hh.school.analyst.candidate.service.UserService;
import ru.hh.school.analyst.dashboard.dto.CandidateDashboardResponse;
import ru.hh.school.analyst.review.repository.CandidateScoreProjection;
import ru.hh.school.analyst.review.repository.OpenTaskReviewRepository;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class DashboardService {

  private final UserService userService;
  private final OpenTaskReviewRepository openTaskReviewRepository;

  public DashboardService(UserService userService, OpenTaskReviewRepository openTaskReviewRepository) {
    this.userService = userService;
    this.openTaskReviewRepository = openTaskReviewRepository;
  }

  @Transactional(readOnly = true)
  public List<CandidateDashboardResponse> getCandidates() {
    Map<Long, Long> totalScoreByUserId = openTaskReviewRepository.sumScoresByCandidate().stream()
        .collect(Collectors.toMap(CandidateScoreProjection::getUserId, CandidateScoreProjection::getTotalScore));

    return userService.getAllByRole(Role.CANDIDATE).stream()
        .map(user -> new CandidateDashboardResponse(
            user.getEmail(),
            user.getSelectionResult(),
            totalScoreByUserId.getOrDefault(user.getId(), 0L).intValue()
        ))
        .toList();
  }
}
