package ru.hh.school.analyst.storage.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import ru.hh.school.analyst.storage.entity.TaskFile;

import java.time.OffsetDateTime;

@Schema(description = "Файл, прикреплённый к заданию")
public record TaskFileResponse(

        @Schema(description = "Идентификатор файла", example = "12")
        Long id,

        @Schema(description = "Оригинальное имя файла", example = "dataset.csv")
        String originalName,

        @Schema(description = "MIME-тип файла", example = "text/csv")
        String contentType,

        @Schema(description = "Размер файла в байтах", example = "10240")
        long sizeBytes,

        @Schema(description = "Дата загрузки файла", example = "2026-06-08T15:20:00Z")
        OffsetDateTime uploadedAt
) {

    public static TaskFileResponse from(TaskFile file) {
        return new TaskFileResponse(
                file.getId(),
                file.getOriginalName(),
                file.getContentType(),
                file.getSizeBytes(),
                file.getUploadedAt()
        );
    }
}
