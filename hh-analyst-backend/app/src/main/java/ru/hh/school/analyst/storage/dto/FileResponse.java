package ru.hh.school.analyst.storage.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import ru.hh.school.analyst.storage.entity.File;

import java.time.Instant;

@Schema(description = "Файл, прикреплённый к заданию")
public record FileResponse(

        @Schema(description = "Идентификатор файла", example = "12")
        Long id,

        @Schema(description = "Оригинальное имя файла", example = "dataset.csv")
        String originalName,

        @Schema(description = "MIME-тип файла", example = "text/csv")
        String contentType,

        @Schema(description = "Размер файла в байтах", example = "10240")
        long sizeBytes,

        @Schema(description = "Дата загрузки файла", example = "2026-06-08T15:20:00Z")
        Instant uploadedAt,

        @Schema(description = "Presigned URL для скачивания файла из MinIO", example = "http://localhost:9000/school-analyst/...")
        String url
) {

    public static FileResponse from(File file, String url) {
        return new FileResponse(
                file.getId(),
                file.getOriginalName(),
                file.getContentType(),
                file.getSizeBytes(),
                file.getUploadedAt(),
                url
        );
    }
}
