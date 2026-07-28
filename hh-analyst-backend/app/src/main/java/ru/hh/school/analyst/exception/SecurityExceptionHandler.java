package ru.hh.school.analyst.exception;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.web.AuthenticationEntryPoint;
import org.springframework.security.web.access.AccessDeniedHandler;
import org.springframework.stereotype.Component;
import ru.hh.school.analyst.exception.dto.ErrorResponse;
import tools.jackson.databind.ObjectMapper;

import java.io.IOException;

@Component
public class SecurityExceptionHandler implements AuthenticationEntryPoint, AccessDeniedHandler {

    private final ObjectMapper objectMapper;

    public SecurityExceptionHandler(ObjectMapper objectMapper) {
        this.objectMapper = objectMapper;
    }

    @Override
    public void commence(HttpServletRequest request, HttpServletResponse response,
                         AuthenticationException authException) throws IOException {
        writeError(response, HttpServletResponse.SC_UNAUTHORIZED,
                "Unauthorized", "Authentication required", request.getRequestURI());
    }

    @Override
    public void handle(HttpServletRequest request, HttpServletResponse response,
                       AccessDeniedException accessDeniedException) throws IOException {
        writeError(response, HttpServletResponse.SC_FORBIDDEN,
                "Forbidden", "Access denied", request.getRequestURI());
    }

    public void writeUnauthorized(HttpServletResponse response,
                                  String message, String path) throws IOException {
        writeError(response,
            HttpServletResponse.SC_UNAUTHORIZED,
            "Unauthorized",
            message,
            path);
    }

    public void writeForbidden(HttpServletResponse response, String message, String path) throws IOException {
        writeError(response, HttpServletResponse.SC_FORBIDDEN, "Forbidden", message, path);
    }

    private void writeError(HttpServletResponse response, int status,
                            String error, String message, String path) throws IOException {
        response.setStatus(status);
        response.setContentType("application/json");
        response.getWriter().write(
                objectMapper.writeValueAsString(ErrorResponse.of(status, error, message, path))
        );
    }
}
