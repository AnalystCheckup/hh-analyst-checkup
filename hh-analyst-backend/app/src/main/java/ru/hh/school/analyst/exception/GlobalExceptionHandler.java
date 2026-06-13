package ru.hh.school.analyst.exception;

import jakarta.servlet.http.HttpServletRequest;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.multipart.MaxUploadSizeExceededException;
import ru.hh.school.analyst.exception.dto.ErrorResponse;
import ru.hh.school.analyst.storage.exception.FileRecordNotFoundException;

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

    @ExceptionHandler(FileRecordNotFoundException.class)
    public ResponseEntity<ErrorResponse> handleFileNotFound(
            RuntimeException ex, HttpServletRequest request) {

        return ResponseEntity.status(404).body(
                ErrorResponse.of(404, "Not Found", ex.getMessage(), request.getRequestURI())
        );
    }

    @ExceptionHandler(MaxUploadSizeExceededException.class)
    public ResponseEntity<ErrorResponse> handleMaxUploadSizeExceeded(
            MaxUploadSizeExceededException ex, HttpServletRequest request) {

        return ResponseEntity.status(413).body(
                ErrorResponse.of(413, "Payload Too Large", "Uploaded file exceeds the maximum allowed size", request.getRequestURI())
        );
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<ErrorResponse> handleGeneral(
            Exception ex, HttpServletRequest request) {

        logger.error("Unhandled exception on request {}", request.getRequestURI(), ex);

        return ResponseEntity.internalServerError().body(
                ErrorResponse.of(500, "Internal Server Error",
                        "Internal server error", request.getRequestURI())
        );
    }
}
