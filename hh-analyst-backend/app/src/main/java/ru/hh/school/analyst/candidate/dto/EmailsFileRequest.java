package ru.hh.school.analyst.candidate.dto;

import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import org.springframework.web.multipart.MultipartFile;

public record EmailsFileRequest (
    @NotNull(message = "File is required")
    MultipartFile file
) {
}
