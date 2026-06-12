package ru.hh.school.analyst.storage.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import ru.hh.school.analyst.exception.dto.ErrorResponse;
import ru.hh.school.analyst.storage.dto.FileUrlResponse;
import ru.hh.school.analyst.storage.service.TaskFileService;

@RestController
@RequestMapping("/api/files")
@Tag(name = "Файлы", description = "Скачивание файлов")
public class FileController {
    private final TaskFileService taskFileService;

    public FileController(TaskFileService taskFileService) {
        this.taskFileService = taskFileService;
    }

    @Operation(
            summary = "Получить ссылку на скачивание файла",
            description = "Возвращает временную presigned-ссылку на скачивание файла из MinIO."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Ссылка успешно получена"),
            @ApiResponse(responseCode = "401", description = "Не аутентифицирован",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
            @ApiResponse(responseCode = "404", description = "Файл не найден",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
    })
    @GetMapping("/{fileId}/url")
    public ResponseEntity<FileUrlResponse> getFileUrl(@PathVariable Long fileId) {
        return ResponseEntity.ok(taskFileService.getFileUrl(fileId));
    }
}
