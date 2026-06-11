package ru.hh.school.analyst.config;


import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenApiConfig {

  @Bean
  public OpenAPI analystApiOpenAPI() {
    return new OpenAPI()
        .info(new Info()
            .title("Analyst School Selection Platform API")
            .version("1.0.0")
            .description("API веб-платформы для управления отбором кандидатов в Школу Аналитиков."));
  }
}

