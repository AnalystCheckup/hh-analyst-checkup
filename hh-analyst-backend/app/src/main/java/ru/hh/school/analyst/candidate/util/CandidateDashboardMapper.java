package ru.hh.school.analyst.candidate.util;

import org.springframework.stereotype.Component;
import ru.hh.school.analyst.candidate.dto.CandidateDashboardResponse;
import ru.hh.school.analyst.candidate.dto.CandidateDashboardRow;

import java.time.LocalDate;
import java.time.Period;

@Component
public class CandidateDashboardMapper {

  public CandidateDashboardResponse toResponse(CandidateDashboardRow row) {
    return new CandidateDashboardResponse(
        row.userId(),
        row.firstName(),
        row.lastName(),
        row.middleName(),
        row.email(),
        calculateAge(row.birthDate()),
        row.university(),
        row.selectionResult(),
        row.totalOpenScore() + row.totalTestScore()
    );
  }

  private Integer calculateAge(LocalDate birthDate) {
    if (birthDate == null) {
      return null;
    }

    return Period.between(birthDate, LocalDate.now()).getYears();
  }
}
