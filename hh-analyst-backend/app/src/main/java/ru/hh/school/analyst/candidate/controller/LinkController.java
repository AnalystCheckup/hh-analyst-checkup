package ru.hh.school.analyst.candidate.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.ModelAttribute;
import ru.hh.school.analyst.candidate.dto.EmailsFileRequest;
import ru.hh.school.analyst.candidate.dto.EmailsRequest;
import ru.hh.school.analyst.candidate.dto.UserShortResponse;
import ru.hh.school.analyst.candidate.service.MagicLinkService;
import ru.hh.school.analyst.exception.dto.ErrorResponse;

import java.util.List;

@RestController
@RequestMapping("/api/magicLinks")
@Tag(name = "Magic Links", description = "Отправка ссылок для входа")
public class LinkController {
    private final MagicLinkService magicLinkService;

    public LinkController(MagicLinkService magicLinkService) {
        this.magicLinkService = magicLinkService;
    }

    @Operation(
            summary = "Отправить Magic Links",
            description = "Создаёт пользователей если не существуют, генерирует токены и отправляет Magic Links на почту. Требует роль ADMIN."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Magic Links успешно отправлены"),
            @ApiResponse(responseCode = "400", description = "Ошибка валидации",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
            @ApiResponse(responseCode = "401", description = "Не аутентифицирован",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
            @ApiResponse(responseCode = "403", description = "Недостаточно прав",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
    })
    @PostMapping("/send")
    public ResponseEntity<List<UserShortResponse>> sendMagicLinks(@RequestBody @Valid EmailsRequest request) {
        List<UserShortResponse> response = magicLinkService.processLinks(request.emails());
        return ResponseEntity.ok(response);
    }

    @Operation(
        summary = "Отправить Magic Links",
        description = "Создаёт пользователей если не существуют, генерирует токены и отправляет Magic Links на почту. Требует роль ADMIN."
    )
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Magic Links успешно отправлены"),
        @ApiResponse(responseCode = "400", description = "Ошибка валидации",
            content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
        @ApiResponse(responseCode = "401", description = "Не аутентифицирован",
            content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
        @ApiResponse(responseCode = "403", description = "Недостаточно прав",
            content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
    })
    @PostMapping("/sendFile")
    public ResponseEntity<List<UserShortResponse>> sendMagicLinksFromFile(@Valid @ModelAttribute EmailsFileRequest request) {
        List<UserShortResponse> response = magicLinkService.processLinksFile(request.file());
        return ResponseEntity.ok(response);
    }
}
