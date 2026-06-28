package ru.hh.school.analyst.config;

import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.annotation.Configuration;
import ru.hh.school.analyst.config.properties.TaskAssignmentProperties;

@Configuration
@EnableConfigurationProperties(TaskAssignmentProperties.class)
public class TaskAssignmentConfig {
}
