package ru.hh.school.analyst.task.exception;

import io.swagger.v3.oas.annotations.media.Schema;

import java.util.List;

@Schema(description = "Ответ API при ошибке")
public record ApiErrorResponse(

    @Schema(description = "HTTP-статус ошибки", example = "400")
    int status,

    @Schema(description = "Общее сообщение об ошибке", example = "Request validation failed")
    String message,

    @Schema(description = "Ошибки по конкретным полям или параметрам запроса")
    List<FieldErrorResponse> fieldErrors
) {

  @Schema(description = "Ошибка конкретного поля или параметра")
  public record FieldErrorResponse(

      @Schema(description = "Название поля или параметра", example = "maxScore")
      String field,

      @Schema(description = "Сообщение об ошибке", example = "Maximum score must not exceed 100")
      String message
  ) {
  }
}