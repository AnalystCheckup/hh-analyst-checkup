package ru.hh.school.analyst.candidate.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.ArraySchema;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.data.domain.Sort;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import ru.hh.school.analyst.candidate.dto.CandidateDashboardResponse;
import ru.hh.school.analyst.candidate.dto.CandidateSortField;
import ru.hh.school.analyst.candidate.entity.SelectionResult;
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
      description = """
          Возвращает кандидатов с ФИО, email, возрастом, ВУЗом,
          результатом отбора и суммарным баллом за проверенные задания.
          Возраст может отсутствовать, если кандидат не указал дату рождения.
          Поддерживает фильтрацию по результату отбора и диапазону возраста,
          а также сортировку по ФИО, суммарному баллу или названию ВУЗа.
          """
  )
  @ApiResponses({
      @ApiResponse(
          responseCode = "200",
          description = "Список абитуриентов получен",
          content = @Content(array = @ArraySchema(schema = @Schema(implementation = CandidateDashboardResponse.class)))
      ),
      @ApiResponse(responseCode = "400", description = "Некорректные значения параметров фильтрации или сортировки",
          content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
      @ApiResponse(responseCode = "401", description = "Не аутентифицирован",
          content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
      @ApiResponse(responseCode = "403", description = "Недостаточно прав",
          content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
  })
  @GetMapping("/candidates")
  public List<CandidateDashboardResponse> getCandidates(
      @RequestParam(required = false)
      @Parameter(description = "Фильтр по результату отбора: PASS, REJECT, PENDING, NOT_SUBMITTED. Если не указан — возвращаются все кандидаты")
      SelectionResult status,

      @RequestParam(required = false, defaultValue = "TOTAL_SCORE")
      @Parameter(description = "Поле сортировки: FULL_NAME (по фамилии, имени и отчеству) или TOTAL_SCORE (по суммарному баллу) или UNIVERSITY (по названию ВУЗа). По умолчанию TOTAL_SCORE")
      CandidateSortField sortBy,

      @RequestParam(required = false, defaultValue = "DESC")
      @Parameter(description = "Направление сортировки: ASC или DESC. Учитывается только если задан sortBy. По умолчанию DESC")
      Sort.Direction sortDirection,

      @RequestParam(required = false)
      @Parameter(description = "Минимальный возраст включительно")
      Integer ageFrom,

      @RequestParam(required = false)
      @Parameter(description = "Максимальный возраст включительно")
      Integer ageTo
  ) {
    return dashboardService.getCandidates(status, sortBy, sortDirection, ageFrom, ageTo);
  }
}
