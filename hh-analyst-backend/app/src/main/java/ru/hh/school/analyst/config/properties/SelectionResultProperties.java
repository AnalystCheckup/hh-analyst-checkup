package ru.hh.school.analyst.config.properties;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "app.selection-result")
public record SelectionResultProperties(
    long passPercentage
) {
}
