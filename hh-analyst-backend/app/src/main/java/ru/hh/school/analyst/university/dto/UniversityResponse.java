package ru.hh.school.analyst.university.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import ru.hh.school.analyst.university.entity.University;

@Schema(description = "Университет")
public record UniversityResponse(

    @Schema(description = "Id университета", example = "1")
    Long id,

    @Schema(description = "Название университета", example = "Московский государственный университет им. М.В. Ломоносова")
    String name
) {
  public static UniversityResponse from(University university) {
    return new UniversityResponse(university.getId(), university.getName());
  }
}
