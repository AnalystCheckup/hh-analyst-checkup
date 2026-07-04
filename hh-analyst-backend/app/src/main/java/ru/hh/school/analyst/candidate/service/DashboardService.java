package ru.hh.school.analyst.candidate.service;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import ru.hh.school.analyst.candidate.dto.CandidateDashboardResponse;
import ru.hh.school.analyst.candidate.entity.Role;
import ru.hh.school.analyst.candidate.repository.UserRepository;

import java.util.List;

@Service
public class DashboardService {

  private final UserRepository userRepository;

  public DashboardService(UserRepository userRepository) {
    this.userRepository = userRepository;
  }

  @Transactional(readOnly = true)
  public List<CandidateDashboardResponse> getCandidates() {
    return userRepository.findDashboardCandidates(Role.CANDIDATE);
  }
}
