package ru.hh.school.analyst.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.Operation;
import io.swagger.v3.oas.models.PathItem;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.media.Content;
import io.swagger.v3.oas.models.media.MediaType;
import io.swagger.v3.oas.models.media.Schema;
import io.swagger.v3.oas.models.media.StringSchema;
import io.swagger.v3.oas.models.parameters.QueryParameter;
import io.swagger.v3.oas.models.responses.ApiResponse;
import io.swagger.v3.oas.models.responses.ApiResponses;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenApiConfig {

    @Bean
    public OpenAPI customOpenAPI() {
        return new OpenAPI()
                .info(new Info().title("AnalystCheckup API").version("1.0.0"))
                .path("/api/auth/magicLink", new PathItem()
                        .post(new Operation()
                                .addTagsItem("Аутентификация")
                                .summary("Вход по Magic Link")
                                .description("Принимает токен как параметр запроса, аутентифицирует пользователя и возвращает сессию.")
                                .addParametersItem(new QueryParameter()
                                        .name("token")
                                        .required(true)
                                        .schema(new StringSchema().example("OW43hOsjGVg6x-0Bk7WKlaOPzsVZJzHkOe_4kSc6nMY"))
                                )
                                .responses(new ApiResponses()
                                        .addApiResponse("302", new ApiResponse()
                                                .description("Успешная аутентификация, редирект на страницу регистрации"))
                                        .addApiResponse("401", new ApiResponse()
                                                .description("Невалидный или просроченный токен")
                                                .content(new Content().addMediaType("application/json",
                                                        new MediaType().schema(new Schema<>().$ref("#/components/schemas/ErrorResponse")))))
                                )
                        )
                );
    }
}
