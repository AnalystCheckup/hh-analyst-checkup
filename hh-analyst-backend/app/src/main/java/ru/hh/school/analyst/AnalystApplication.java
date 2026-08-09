package ru.hh.school.analyst;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.ConfigurationPropertiesScan;
import org.springframework.scheduling.annotation.EnableAsync;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@ConfigurationPropertiesScan
@EnableScheduling
// Нужен предварительной проверке заданий: она запускается после сдачи ответов и занимает до
// минуты, поэтому выполняется в фоне, а не в потоке запроса кандидата.
@EnableAsync
public class AnalystApplication {
    public static void main(String[] args) {
        SpringApplication.run(AnalystApplication.class, args);
    }
}
