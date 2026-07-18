package ru.hh.school.analyst.task.dto.testTask;

import java.util.List;

public record TestTaskListResponse(
    List<TestTaskShortResponse> tasks
) {
}
