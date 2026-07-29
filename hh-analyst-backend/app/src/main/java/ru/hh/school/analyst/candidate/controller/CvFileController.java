package ru.hh.school.analyst.candidate.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;
import ru.hh.school.analyst.candidate.entity.User;
import ru.hh.school.analyst.candidate.service.CvService;
import ru.hh.school.analyst.exception.dto.ErrorResponse;
import ru.hh.school.analyst.storage.dto.FileResponse;

import java.util.List;

@RestController
@RequestMapping("/api/profile/cv")
@Tag(name = "CV кандидата", description = "Загрузка и управление резюме кандидата")
public class CvFileController {

  private final CvService cvService;

  public CvFileController(CvService cvService) {
    this.cvService = cvService;
  }

  @Operation(
      summary = "Получить список CV",
      description = "Возвращает все загруженные резюме текущего кандидата."
  )
  @ApiResponses({
      @ApiResponse(responseCode = "200", description = "Список файлов получен"),
      @ApiResponse(responseCode = "401", description = "Не аутентифицирован",
          content = @Content(schema = @Schema(implementation = ErrorResponse.class))
      ),
      @ApiResponse(responseCode = "403", description = "Регистрация кандидата не завершена",
          content = @Content(schema = @Schema(implementation = ErrorResponse.class))
      )
  })
  @GetMapping
  public ResponseEntity<List<FileResponse>> getAll(@AuthenticationPrincipal User user) {
    return ResponseEntity.ok(cvService.getAll(user.getId()));
  }

  @Operation(
      summary = "Загрузить CV",
      description = "Прикрепляет файл резюме (PDF или DOCX). Максимум 5 файлов, каждый до 5 МБ."
  )
  @ApiResponses({
      @ApiResponse(responseCode = "201", description = "Файл успешно загружен"),
      @ApiResponse(responseCode = "401", description = "Не аутентифицирован",
          content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
      @ApiResponse(responseCode = "403", description = "Регистрация кандидата не завершена",
          content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
      @ApiResponse(responseCode = "400", description = "Невалидный формат или размер файла",
          content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
      @ApiResponse(responseCode = "409", description = "Превышен лимит количества файлов",
          content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
      @ApiResponse(responseCode = "413", description = "Файл превышает максимально допустимый размер multipart",
          content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
  })
  @PostMapping
  public ResponseEntity<FileResponse> upload(
      @RequestParam("file") MultipartFile file,
      @AuthenticationPrincipal User user) {
    return ResponseEntity.status(HttpStatus.CREATED).body(cvService.upload(user, file));
  }

  @Operation(
      summary = "Удалить CV",
      description = "Удаляет файл резюме текущего кандидата по идентификатору."
  )
  @ApiResponses({
      @ApiResponse(responseCode = "204", description = "Файл успешно удалён"),
      @ApiResponse(responseCode = "401", description = "Не аутентифицирован",
          content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
      @ApiResponse(responseCode = "403", description = "Регистрация кандидата не завершена",
          content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
      @ApiResponse(responseCode = "404", description = "Файл не найден",
          content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
  })
  @DeleteMapping("/{fileId}")
  public ResponseEntity<Void> delete(
      @PathVariable Long fileId,
      @AuthenticationPrincipal User user) {
    cvService.delete(user, fileId);
    return ResponseEntity.noContent().build();
  }
}
