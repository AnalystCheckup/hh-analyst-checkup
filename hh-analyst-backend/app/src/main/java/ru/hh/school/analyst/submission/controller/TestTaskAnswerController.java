package ru.hh.school.analyst.submission.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import ru.hh.school.analyst.candidate.entity.User;
import ru.hh.school.analyst.submission.dto.TestTaskAnswerRequest;
import ru.hh.school.analyst.submission.dto.TestTaskAnswerResponse;
import ru.hh.school.analyst.submission.service.TestAssignmentSubmissionService;
import ru.hh.school.analyst.submission.service.TestTaskAnswerService;

@Tag(name = "Ответы на тестовые задания", description = "Сохранение ответов и завершение теста")
@RestController
@RequestMapping("/api/testTasksAnswers")
public class TestTaskAnswerController {

  private final TestTaskAnswerService answerService;
  private final TestAssignmentSubmissionService submissionService;

  public TestTaskAnswerController(TestTaskAnswerService answerService, TestAssignmentSubmissionService submissionService) {
    this.answerService = answerService;
    this.submissionService = submissionService;
  }

  @Operation(summary = "Сохранить ответ на тестовое задание")
  @PutMapping
  public ResponseEntity<TestTaskAnswerResponse> saveAnswer(
      @AuthenticationPrincipal User user,
      @RequestBody @Valid TestTaskAnswerRequest request
  ) {
    return ResponseEntity.ok(answerService.save(request, user.getId()));
  }

  @Operation(summary = "Завершить и сдать тест")
  @PatchMapping("/test/{testAssignmentId}/submit")
  public ResponseEntity<Void> submitTest(
      @AuthenticationPrincipal User user,
      @PathVariable Long testAssignmentId
  ) {
    submissionService.submit(testAssignmentId, user.getId());
    return ResponseEntity.noContent().build();
  }
}
