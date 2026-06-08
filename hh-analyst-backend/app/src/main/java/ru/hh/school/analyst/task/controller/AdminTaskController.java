package ru.hh.school.analyst.task.controller;

import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import ru.hh.school.analyst.task.dto.CreateOpenTaskRequest;
import ru.hh.school.analyst.task.dto.TaskDetailsResponse;
import ru.hh.school.analyst.task.dto.TaskShortResponse;
import ru.hh.school.analyst.task.dto.UpdateOpenTaskRequest;
import ru.hh.school.analyst.task.entity.TaskStatus;
import ru.hh.school.analyst.task.service.TaskService;

import java.util.List;

@RestController
@RequestMapping("/api/admin/tasks")
public class AdminTaskController {

  private final TaskService taskService;

  public AdminTaskController(TaskService taskService) {
    this.taskService = taskService;
  }

  @PostMapping("/open")
  public TaskDetailsResponse createOpenTask(@Valid @RequestBody CreateOpenTaskRequest request) {
    return taskService.createOpenTask(request);
  }

  @GetMapping
  public List<TaskShortResponse> getTasks(@RequestParam(required = false) TaskStatus status) {
    return taskService.getTasks(status);
  }

  @GetMapping("/{taskId}")
  public TaskDetailsResponse getTaskById(@PathVariable Long taskId) {
    return taskService.getTaskById(taskId);
  }

  @PutMapping("/{taskId}")
  public TaskDetailsResponse updateTask(
      @PathVariable Long taskId,
      @Valid @RequestBody UpdateOpenTaskRequest request) {
    return taskService.updateTask(taskId, request);
  }

  @PostMapping("/{taskId}/publish")
  public TaskDetailsResponse publishTask(@PathVariable Long taskId) {
    return taskService.publishTask(taskId);
  }

  @PostMapping("/{taskId}/archive")
  public TaskDetailsResponse archiveTask(@PathVariable Long taskId) {
    return taskService.archiveTask(taskId);
  }
}