package ru.hh.school.analyst.candidate.dto;

import ru.hh.school.analyst.candidate.entity.SelectionResult;

import java.time.LocalDate;

public record CandidateDashboardRow(
    Long userId,
    String firstName,
    String lastName,
    String middleName,
    String email,
    SelectionResult selectionResult,
    LocalDate birthDate,
    String university,
    long totalOpenScore,
    long totalTestScore
) {
}
