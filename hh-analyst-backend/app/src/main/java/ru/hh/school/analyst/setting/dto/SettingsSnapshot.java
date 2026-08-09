package ru.hh.school.analyst.setting.dto;

import ru.hh.school.analyst.setting.entity.SelectionStatus;

import java.time.Instant;

public record SettingsSnapshot(
    SelectionStatus status,

    Instant deadline,

    Integer countTasksWithCoding,

    Integer countTasksWithoutCoding,

    Integer countTasksForTest,

    Integer durationMinutesOfTest,

    String inviteMessage
) {
}
