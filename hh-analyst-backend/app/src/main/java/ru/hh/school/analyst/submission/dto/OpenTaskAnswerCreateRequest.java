package ru.hh.school.analyst.submission.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotNull;
import org.springframework.web.multipart.MultipartFile;

@Schema(description = "Запрос на добавление ответа на задание")
public record OpenTaskAnswerCreateRequest (
    @Schema(description = "Идентификатор задания")
    @NotNull
    Long assignmentId

//    @Schema(description = "Файл ответа")
//    @NotNull
//    MultipartFile file
) {
}
