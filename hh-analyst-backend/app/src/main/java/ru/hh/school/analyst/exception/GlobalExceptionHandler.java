package ru.hh.school.analyst.exception;

import jakarta.servlet.http.HttpServletRequest;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import ru.hh.school.analyst.exception.dto.ErrorResponse;
import ru.hh.school.analyst.storage.FileNotFoundException;
import ru.hh.school.analyst.storage.TaskFileNotFoundException;

import java.util.List;

@RestControllerAdvice
public class GlobalExceptionHandler {
    private static final Logger logger = LoggerFactory.getLogger(GlobalExceptionHandler.class);

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ErrorResponse> handleValidation(
            MethodArgumentNotValidException ex, HttpServletRequest request) {

        List<ErrorResponse.FieldError> fieldErrors = ex.getBindingResult().getFieldErrors()
                .stream()
                .map(e -> new ErrorResponse.FieldError(e.getField(), e.getDefaultMessage()))
                .toList();

        return ResponseEntity.badRequest().body(
                ErrorResponse.withFieldErrors(400, "Bad Request",
                        "Request validation failed", request.getRequestURI(), fieldErrors)
        );
    }

    @ExceptionHandler({TaskFileNotFoundException.class, FileNotFoundException.class})
    public ResponseEntity<ErrorResponse> handleFileNotFound(
            RuntimeException ex, HttpServletRequest request) {

        return ResponseEntity.status(404).body(
                ErrorResponse.of(404, "Not Found", ex.getMessage(), request.getRequestURI())
        );
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<ErrorResponse> handleGeneral(
            Exception ex, HttpServletRequest request) {

        return ResponseEntity.internalServerError().body(
                ErrorResponse.of(500, "Internal Server Error",
                        ex.getMessage(), request.getRequestURI())
        );
    }
}
