package ru.hh.school.analyst.exception.dto;

import java.util.List;

public record ErrorResponse(
        int status,
        String error,
        String message,
        String path,
        List<FieldError> fieldErrors
) {
    public record FieldError(
            String field,
            String message
    ) {}

    public static ErrorResponse of(int status, String error, String message, String path) {
        return new ErrorResponse(status, error, message, path, null);
    }

    public static ErrorResponse withFieldErrors(int status, String error, String message,
                                                String path, List<FieldError> fieldErrors) {
        return new ErrorResponse(status, error, message, path, fieldErrors);
    }
}
