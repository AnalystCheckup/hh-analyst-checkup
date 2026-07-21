package ru.hh.school.analyst.config.properties;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "app.tasks")
public record TaskAssignmentProperties(int withCodingCount, int withoutCodingCount, int countForTest, int durationMinutesOfTest) {
}
