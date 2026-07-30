package ru.hh.school.analyst.candidate.service;

import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import ru.hh.school.analyst.candidate.dto.CandidateDashboardResponse;
import ru.hh.school.analyst.candidate.dto.CandidateSortField;
import ru.hh.school.analyst.candidate.entity.SelectionResult;
import ru.hh.school.analyst.candidate.exception.InvalidAgeRangeException;
import ru.hh.school.analyst.candidate.repository.UserRepository;
import ru.hh.school.analyst.candidate.util.CandidateDashboardMapper;

import java.text.Collator;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;

@Service
public class DashboardService {

  private final UserRepository userRepository;
  private final CandidateDashboardMapper candidateDashboardMapper;

  public DashboardService(UserRepository userRepository, CandidateDashboardMapper candidateDashboardMapper) {
    this.userRepository = userRepository;
    this.candidateDashboardMapper = candidateDashboardMapper;
  }

  @Transactional(readOnly = true)
  public List<CandidateDashboardResponse> getCandidates(SelectionResult status, CandidateSortField sortBy, Sort.Direction sortDirection, Integer ageFrom, Integer ageTo) {
    validateAgeRange(ageFrom, ageTo);

    List<CandidateDashboardResponse> candidates = userRepository.findDashboardCandidates(status)
        .stream()
        .map(candidateDashboardMapper::toResponse)
        .filter(candidate -> matchesAgeRange(candidate.age(), ageFrom, ageTo))
        .toList();

    if (sortBy == null) {
      return candidates;
    }

    Comparator<CandidateDashboardResponse> comparator = comparatorFor(sortBy, sortDirection);

    return candidates.stream()
        .sorted(comparator)
        .toList();
  }

  private boolean matchesAgeRange(Integer age, Integer ageFrom, Integer ageTo) {
    if (ageFrom == null && ageTo == null) {
      return true;
    }

    if (age == null) {
      return false;
    }

    if (ageFrom != null && age < ageFrom) {
      return false;
    }

    return ageTo == null || age <= ageTo;
  }

  private void validateAgeRange(Integer ageFrom, Integer ageTo) {
    if (ageFrom != null && ageFrom < 0) {
      throw new InvalidAgeRangeException("ageFrom must not be negative");
    }

    if (ageTo != null && ageTo < 0) {
      throw new InvalidAgeRangeException ("ageTo must not be negative");
    }

    if (ageFrom != null && ageTo != null && ageFrom > ageTo) {
      throw new InvalidAgeRangeException ("ageFrom must be less than or equal to ageTo");
    }
  }

  private Comparator<CandidateDashboardResponse> comparatorFor(CandidateSortField sortBy, Sort.Direction sortDirection) {
    Comparator<CandidateDashboardResponse> fieldComparator = switch (sortBy) {
      case FULL_NAME -> fullNameComparator(sortDirection).thenComparing(totalScoreComparator(sortDirection));
      case TOTAL_SCORE -> totalScoreComparator(sortDirection);
      case UNIVERSITY -> universityComparator(sortDirection);
    };

    // Заполненные (есть и имя, и фамилия) кандидаты всегда выше незаполненных,
    // независимо от выбранного поля сортировки - сортировка по sortBy применяется
    // уже внутри каждой из двух групп.
    return Comparator
        .comparing((CandidateDashboardResponse candidate) -> !isNameFilled(candidate))
        .thenComparing(fieldComparator);
  }

  private boolean isNameFilled(CandidateDashboardResponse candidate) {
    return candidate.firstName() != null && candidate.lastName() != null;
  }

  private Comparator<CandidateDashboardResponse> totalScoreComparator(Sort.Direction sortDirection) {
    return applyDirection(Comparator.comparingLong(CandidateDashboardResponse::totalScore), sortDirection);
  }

  private Comparator<CandidateDashboardResponse> fullNameComparator(Sort.Direction sortDirection) {
    // Collator создаётся локально на каждый вызов - javadoc java.text.Collator
    // не гарантирует потокобезопасность, а DashboardService это синглтон-бин,
    // обслуживающий параллельные HTTP-запросы.
    Collator collator = Collator.getInstance(new Locale("ru", "RU"));
    collator.setStrength(Collator.PRIMARY);

    // Направление применяется к самому сравнению значений, а не через .reversed()
    // поверх nullsLast — иначе разворачивается и порядок null-ов, и незаполненные
    // ФИО при DESC уезжают наверх вместо того, чтобы остаться внизу (см. universityComparator).
    Comparator<String> valueComparator = sortDirection == Sort.Direction.DESC
        ? (left, right) -> collator.compare(right, left)
        : collator::compare;

    Comparator<String> nameComparator = Comparator.nullsLast(valueComparator);

    return Comparator
        .comparing(CandidateDashboardResponse::lastName, nameComparator)
        .thenComparing(CandidateDashboardResponse::firstName, nameComparator)
        .thenComparing(CandidateDashboardResponse::middleName, nameComparator);
  }

  private Comparator<CandidateDashboardResponse> universityComparator(Sort.Direction sortDirection) {
    Collator collator = Collator.getInstance(new Locale("ru", "RU"));
    collator.setStrength(Collator.PRIMARY);
    Comparator<String> universityNameComparator;

    if (sortDirection == Sort.Direction.DESC) {
      universityNameComparator = (left, right) -> collator.compare(right, left);
    } else {
      universityNameComparator = collator::compare;
    }

    return Comparator.comparing(
        CandidateDashboardResponse::university,
        Comparator.nullsLast(universityNameComparator)
    );
  }

  private <T> Comparator<T> applyDirection(Comparator<T> comparator, Sort.Direction sortDirection) {
    return sortDirection == Sort.Direction.DESC ? comparator.reversed() : comparator;
  }
}
