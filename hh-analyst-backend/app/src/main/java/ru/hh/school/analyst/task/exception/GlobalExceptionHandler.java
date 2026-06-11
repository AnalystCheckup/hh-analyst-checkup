package ru.hh.school.analyst.task.exception;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import ru.hh.school.analyst.task.exception.TaskNotFoundException;
import ru.hh.school.analyst.task.exception.TaskStatusConflictException;

import java.util.List;

@RestControllerAdvice
public class GlobalExceptionHandler {

  @ExceptionHandler(MethodArgumentNotValidException.class)
  public ResponseEntity<ApiErrorResponse> handleValidationException(MethodArgumentNotValidException exception) {
    List<ApiErrorResponse.FieldErrorResponse> fieldErrors = exception.getBindingResult()
        .getFieldErrors()
        .stream()
        .map(this::toFieldErrorResponse)
        .toList();

    ApiErrorResponse response = new ApiErrorResponse(
        HttpStatus.BAD_REQUEST.value(),
        "Request validation failed",
        fieldErrors
    );

    return ResponseEntity
        .status(HttpStatus.BAD_REQUEST)
        .body(response);
  }

  @ExceptionHandler(TaskNotFoundException.class)
  public ResponseEntity<ApiErrorResponse> handleTaskNotFoundException(TaskNotFoundException exception) {
    ApiErrorResponse response = new ApiErrorResponse(
        HttpStatus.NOT_FOUND.value(),
        exception.getMessage(),
        List.of()
    );

    return ResponseEntity
        .status(HttpStatus.NOT_FOUND)
        .body(response);
  }

  @ExceptionHandler(TaskStatusConflictException.class)
  public ResponseEntity<ApiErrorResponse> handleTaskStatusConflictException(TaskStatusConflictException exception) {
    ApiErrorResponse response = new ApiErrorResponse(
        HttpStatus.CONFLICT.value(),
        exception.getMessage(),
        List.of()
    );

    return ResponseEntity
        .status(HttpStatus.CONFLICT)
        .body(response);
  }

  @ExceptionHandler(Exception.class)
  public ResponseEntity<ApiErrorResponse> handleUnexpectedException(Exception exception) {
    ApiErrorResponse response = new ApiErrorResponse(
        HttpStatus.INTERNAL_SERVER_ERROR.value(),
        "Internal server error",
        List.of()
    );

    return ResponseEntity
        .status(HttpStatus.INTERNAL_SERVER_ERROR)
        .body(response);
  }

  private ApiErrorResponse.FieldErrorResponse toFieldErrorResponse(FieldError fieldError) {
    return new ApiErrorResponse.FieldErrorResponse(
        fieldError.getField(),
        fieldError.getDefaultMessage()
    );
  }
}
