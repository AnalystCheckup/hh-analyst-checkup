package ru.hh.school.analyst.candidate.dto;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "Поле сортировки списка абитуриентов в дашборде")
public enum CandidateSortField {
  FULL_NAME,
  TOTAL_SCORE,
  UNIVERSITY
}
