package ru.hh.school.analyst.submission.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@Schema(description = "Запрос на добавление ответа на задание")
public record OpenTaskAnswerRequest(
    @Schema(description = "Идентификатор назначения задания кандидату")
    @NotNull
    Long assignmentId,

    @Schema(description = "Файлы ответа")
    @NotEmpty
    List<MultipartFile> files
) {
}
