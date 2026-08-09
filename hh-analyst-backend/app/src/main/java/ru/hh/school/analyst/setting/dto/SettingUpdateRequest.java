package ru.hh.school.analyst.setting.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Size;

import java.time.Instant;

public record SettingUpdateRequest(
    Instant deadline,

    @Min(0)
    Integer countTasksWithCoding,

    @Min(0)
    Integer countTasksWithoutCoding,

    @Min(0)
    Integer countTasksForTest,

    @Min(1)
    Integer durationMinutesOfTest,

    @Size(max = 500)
    String inviteMessage
) {}
