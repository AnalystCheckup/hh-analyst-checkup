package ru.hh.school.analyst.storage.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import ru.hh.school.analyst.storage.entity.File;

import java.time.Instant;

@Schema(description = "Файл, прикреплённый к заданию")
public record FileShortResponse(

    @Schema(description = "Идентификатор файла", example = "12")
    Long id,

    @Schema(description = "Оригинальное имя файла", example = "dataset.csv")
    String originalName,

    @Schema(description = "Дата загрузки файла", example = "2026-06-08T15:20:00Z")
    Instant uploadedAt
) {

  public static FileShortResponse from(File file) {
    return new FileShortResponse(
        file.getId(),
        file.getOriginalName(),
        file.getUploadedAt()
    );
  }
}
