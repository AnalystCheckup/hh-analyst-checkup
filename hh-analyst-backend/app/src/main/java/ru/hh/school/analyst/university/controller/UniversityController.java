package ru.hh.school.analyst.university.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import ru.hh.school.analyst.university.dto.UniversityResponse;
import ru.hh.school.analyst.university.service.UniversityService;

import java.util.List;

@RestController
@RequestMapping("/api/universities")
@Tag(name = "Университеты", description = "Справочник университетов для автокомплита в профиле кандидата")
public class UniversityController {

  private final UniversityService universityService;

  public UniversityController(UniversityService universityService) {
    this.universityService = universityService;
  }

  @Operation(summary = "Получить список университетов")
  @ApiResponses({
      @ApiResponse(responseCode = "200", description = "Список университетов получен"),
      @ApiResponse(responseCode = "401", description = "Не аутентифицирован")
  })
  @GetMapping
  public ResponseEntity<List<UniversityResponse>> getAll() {
    return ResponseEntity.ok(universityService.getAll());
  }
}
