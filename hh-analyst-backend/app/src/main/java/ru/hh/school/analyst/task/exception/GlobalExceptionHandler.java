package ru.hh.school.analyst.task.exception;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.util.List;

@RestControllerAdvice
public class GlobalExceptionHandler {

  private static final Logger log = LoggerFactory.getLogger(GlobalExceptionHandler.class);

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

  @ExceptionHandler(TaskValidationException.class)
  public ResponseEntity<ApiErrorResponse> handleTaskStatusConflictException(TaskValidationException exception) {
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
    log.error("Unexpected server error", exception);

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
