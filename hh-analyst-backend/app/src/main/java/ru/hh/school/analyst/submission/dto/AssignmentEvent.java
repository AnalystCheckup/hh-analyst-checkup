package ru.hh.school.analyst.submission.dto;

import ru.hh.school.analyst.candidate.dto.UserSnapshot;

public record AssignmentEvent(UserSnapshot user) {
}
