package ru.hh.school.analyst.candidate.service;

import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import ru.hh.school.analyst.candidate.dto.CandidateDashboardResponse;
import ru.hh.school.analyst.candidate.dto.CandidateSortField;
import ru.hh.school.analyst.candidate.entity.SelectionResult;
import ru.hh.school.analyst.candidate.repository.UserRepository;

import java.text.Collator;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;

@Service
public class DashboardService {

  private final UserRepository userRepository;

  public DashboardService(UserRepository userRepository) {
    this.userRepository = userRepository;
  }

  @Transactional(readOnly = true)
  public List<CandidateDashboardResponse> getCandidates(SelectionResult status, CandidateSortField sortBy, Sort.Direction sortDirection) {
    List<CandidateDashboardResponse> candidates = userRepository.findDashboardCandidates(status);

    if (sortBy == null) {
      return candidates;
    }

    Comparator<CandidateDashboardResponse> comparator = comparatorFor(sortBy);
    if (sortDirection == Sort.Direction.DESC) {
      comparator = comparator.reversed();
    }

    return candidates.stream().sorted(comparator).toList();
  }

  private Comparator<CandidateDashboardResponse> comparatorFor(CandidateSortField sortBy) {
    return switch (sortBy) {
      case FULL_NAME -> fullNameComparator();
      case TOTAL_SCORE -> Comparator.comparingLong(CandidateDashboardResponse::totalScore);
    };
  }

  private Comparator<CandidateDashboardResponse> fullNameComparator() {
    // Collator создаётся локально на каждый вызов - javadoc java.text.Collator
    // не гарантирует потокобезопасность, а DashboardService это синглтон-бин,
    // обслуживающий параллельные HTTP-запросы.
    Collator collator = Collator.getInstance(new Locale("ru", "RU"));
    collator.setStrength(Collator.PRIMARY);

    Comparator<String> nameComparator = Comparator.nullsLast(collator::compare);

    return Comparator
        .comparing(CandidateDashboardResponse::lastName, nameComparator)
        .thenComparing(CandidateDashboardResponse::firstName, nameComparator);
  }
}
