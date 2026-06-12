package ru.hh.school.analyst.storage.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;
import ru.hh.school.analyst.candidate.entity.User;
import ru.hh.school.analyst.exception.dto.ErrorResponse;
import ru.hh.school.analyst.storage.dto.TaskFileResponse;
import ru.hh.school.analyst.storage.service.TaskFileService;

@RestController
@RequestMapping("/api/admin/tasks/{taskId}/files")
@Tag(name = "Файлы задания (админ)", description = "Управление файлами условия задания")
public class AdminTaskFileController {
    private final TaskFileService taskFileService;

    public AdminTaskFileController(TaskFileService taskFileService) {
        this.taskFileService = taskFileService;
    }

    @Operation(
            summary = "Загрузить файл условия задания",
            description = "Прикрепляет файл к условию задания. Доступно только для заданий в статусе DRAFT. Требует роль ADMIN."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Файл успешно загружен"),
            @ApiResponse(responseCode = "401", description = "Не аутентифицирован",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
            @ApiResponse(responseCode = "403", description = "Недостаточно прав",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
    })
    @PostMapping
    public ResponseEntity<TaskFileResponse> uploadFile(
            @PathVariable Long taskId,
            @RequestParam("file") MultipartFile file,
            @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(taskFileService.uploadConditionFile(taskId, file, user));
    }

    @Operation(
            summary = "Удалить файл условия задания",
            description = "Удаляет файл из условия задания. Доступно только для заданий в статусе DRAFT. Требует роль ADMIN."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Файл успешно удалён"),
            @ApiResponse(responseCode = "401", description = "Не аутентифицирован",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
            @ApiResponse(responseCode = "403", description = "Недостаточно прав",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
            @ApiResponse(responseCode = "404", description = "Файл не найден",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
    })
    @DeleteMapping("/{fileId}")
    public ResponseEntity<Void> deleteFile(@PathVariable Long taskId, @PathVariable Long fileId) {
        taskFileService.deleteConditionFile(taskId, fileId);
        return ResponseEntity.ok().build();
    }
}
