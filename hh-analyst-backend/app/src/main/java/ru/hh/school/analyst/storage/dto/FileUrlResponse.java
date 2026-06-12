package ru.hh.school.analyst.storage.dto;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "Временная ссылка на скачивание файла")
public record FileUrlResponse(

        @Schema(description = "Presigned URL для скачивания файла из MinIO", example = "http://localhost:9000/school-analyst/...")
        String url
) {
}
