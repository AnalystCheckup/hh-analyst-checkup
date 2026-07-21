package ru.hh.school.analyst.candidate.service;

import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import ru.hh.school.analyst.candidate.dto.CandidateDashboardResponse;
import ru.hh.school.analyst.candidate.dto.CandidateDashboardRow;
import ru.hh.school.analyst.candidate.dto.CandidateSortField;
import ru.hh.school.analyst.candidate.entity.SelectionResult;
import ru.hh.school.analyst.candidate.exception.InvalidAgeRangeException;
import ru.hh.school.analyst.candidate.repository.UserRepository;

import java.text.Collator;
import java.time.LocalDate;
import java.time.Period;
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
  public List<CandidateDashboardResponse> getCandidates(SelectionResult status, CandidateSortField sortBy, Sort.Direction sortDirection, Integer ageFrom, Integer ageTo) {
    validateAgeRange(ageFrom, ageTo);

    List<CandidateDashboardResponse> candidates = userRepository.findDashboardCandidates(status)
        .stream()
        .map(this::toResponse)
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

  private CandidateDashboardResponse toResponse(CandidateDashboardRow row) {
    return new CandidateDashboardResponse(
        row.userId(),
        row.firstName(),
        row.lastName(),
        row.email(),
        calculateAge(row.birthDate()),
        row.university(),
        row.selectionResult(),
        row.totalScore()
    );
  }

  private Integer calculateAge(LocalDate birthDate) {
    if (birthDate == null) {
      return null;
    }

    return Period.between(birthDate, LocalDate.now()).getYears();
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
    return switch (sortBy) {
      case FULL_NAME -> applyDirection(fullNameComparator(), sortDirection);
      case TOTAL_SCORE -> applyDirection(Comparator.comparingLong(CandidateDashboardResponse::totalScore), sortDirection);
      case UNIVERSITY -> universityComparator(sortDirection);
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
