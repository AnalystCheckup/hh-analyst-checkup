package ru.hh.school.analyst.dashboard.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.ArraySchema;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import ru.hh.school.analyst.dashboard.dto.CandidateDashboardResponse;
import ru.hh.school.analyst.dashboard.service.DashboardService;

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
  @ApiResponse(
      responseCode = "200",
      description = "Список абитуриентов получен",
      content = @Content(array = @ArraySchema(schema = @Schema(implementation = CandidateDashboardResponse.class)))
  )
  @GetMapping("/candidates")
  public List<CandidateDashboardResponse> getCandidates() {
    return dashboardService.getCandidates();
  }
}
