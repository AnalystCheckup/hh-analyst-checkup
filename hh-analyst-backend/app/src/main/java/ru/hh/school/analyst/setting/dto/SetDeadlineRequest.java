package ru.hh.school.analyst.setting.dto;

import java.time.Instant;

public record SetDeadlineRequest(
    Instant deadline
) {
}
