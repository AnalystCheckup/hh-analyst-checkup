package ru.hh.school.analyst.storage.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.ArraySchema;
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
import ru.hh.school.analyst.storage.dto.TaskFileResponse;
import ru.hh.school.analyst.storage.service.TaskFileService;

import java.util.List;

@RestController
@RequestMapping("/api/tasks/{taskId}/files")
@Tag(name = "Файлы задания", description = "Файлы условия задания")
public class TaskFileController {
    private final TaskFileService taskFileService;

    public TaskFileController(TaskFileService taskFileService) {
        this.taskFileService = taskFileService;
    }

    @Operation(
            summary = "Получить файлы условия задания",
            description = "Возвращает список файлов, прикреплённых к условию задания."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Список файлов получен",
                    content = @Content(array = @ArraySchema(schema = @Schema(implementation = TaskFileResponse.class)))),
            @ApiResponse(responseCode = "401", description = "Не аутентифицирован",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
    })
    @GetMapping
    public ResponseEntity<List<TaskFileResponse>> getFiles(@PathVariable Long taskId) {
        return ResponseEntity.ok(taskFileService.getConditionFiles(taskId));
    }
}
