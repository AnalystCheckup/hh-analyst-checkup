package ru.hh.school.analyst.task.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import ru.hh.school.analyst.task.entity.OpenTask;

@Schema(description = "Информация об открытом задании для кандидата")
public record CandidateOpenTaskResponse(

    @Schema(description = "Идентификатор открытого задания", example = "67")
    Long id,

    @Schema(description = "Название открытого задания", example = "Dataset analysis task")
    String title,

    @Schema(description = "Краткое описание открытого задания", example = "Analyze the dataset and prepare conclusions")
    String shortDescription,

    @Schema(description = "Признак открытого задания с кодом", example = "true")
    Boolean withCoding,

    @Schema(description = "Максимальный балл", example = "100")
    Integer maxScore
) {

  public static CandidateOpenTaskResponse from(OpenTask openTask) {
    return new CandidateOpenTaskResponse(
        openTask.getId(),
        openTask.getTitle(),
        openTask.getShortDescription(),
        openTask.getWithCoding(),
        openTask.getMaxScore()
    );
  }
}
