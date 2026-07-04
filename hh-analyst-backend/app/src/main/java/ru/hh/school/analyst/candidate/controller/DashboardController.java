package ru.hh.school.analyst.candidate.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.ArraySchema;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import ru.hh.school.analyst.candidate.dto.CandidateDashboardResponse;
import ru.hh.school.analyst.candidate.service.DashboardService;
import ru.hh.school.analyst.exception.dto.ErrorResponse;

import java.util.List;

@Tag(name = "Дашборд", description = "Сводная информация по абитуриентам")
@RestController
@RequestMapping("/api/admin/dashboard")
public class DashboardController {

  private final DashboardService dashboardService;

  public DashboardController(DashboardService dashboardService) {
    this.dashboardService = dashboardService;
  }

  @Operation(
      summary = "Получить список абитуриентов",
      description = "Возвращает всех кандидатов с email, результатом отбора и суммарным баллом за проверенные задания. Требует роль ADMIN."
  )
  @ApiResponses({
      @ApiResponse(
          responseCode = "200",
          description = "Список абитуриентов получен",
          content = @Content(array = @ArraySchema(schema = @Schema(implementation = CandidateDashboardResponse.class)))
      ),
      @ApiResponse(responseCode = "401", description = "Не аутентифицирован",
          content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
      @ApiResponse(responseCode = "403", description = "Недостаточно прав",
          content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
  })
  @GetMapping("/candidates")
  public List<CandidateDashboardResponse> getCandidates() {
    return dashboardService.getCandidates();
  }
}
