package ru.hh.school.analyst.config;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpSession;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;
import ru.hh.school.analyst.candidate.entity.Role;
import ru.hh.school.analyst.candidate.entity.Status;
import ru.hh.school.analyst.candidate.entity.User;
import ru.hh.school.analyst.candidate.service.UserService;
import ru.hh.school.analyst.exception.dto.ErrorResponse;
import tools.jackson.databind.ObjectMapper;

import java.io.IOException;
import java.util.Set;

@Component
public class CandidateSessionFilter extends OncePerRequestFilter {

  private static final Logger log = LoggerFactory.getLogger(CandidateSessionFilter.class);
  private static final Set<String> PUBLIC_PATH_PREFIXES = Set.of(
      "/swagger-ui", "/v3/api-docs", "/api/auth"
  );

  private final ObjectMapper objectMapper;
  private final UserService userService;

  public CandidateSessionFilter(ObjectMapper objectMapper, UserService userService) {
    this.objectMapper = objectMapper;
    this.userService = userService;
  }

  @Override
  protected boolean shouldNotFilter(HttpServletRequest request) {
    String path = request.getRequestURI();
    return PUBLIC_PATH_PREFIXES.stream().anyMatch(path::startsWith);
  }

  @Override
  protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response,
                                  FilterChain filterChain) throws ServletException, IOException {
    Authentication authentication = SecurityContextHolder.getContext().getAuthentication();

    if (authentication != null && authentication.getPrincipal() instanceof User user) {
      if (user.getRole() == Role.CANDIDATE && isSessionExpired(user)) {
        if (user.getStatus() != Status.EXPIRED) {
          userService.expireUser(user.getId());
        }

        HttpSession session = request.getSession(false);
        if (session != null) {
          session.invalidate();
        }

        log.info("Session expired for candidate: userId={}", user.getId());
        writeExpiredResponse(response, request.getRequestURI());
        return;
      }
    }

    filterChain.doFilter(request, response);
  }

  private boolean isSessionExpired(User user) {
    if (user.getStatus() == Status.EXPIRED) {
      return true;
    }
    return userService.isTokenExpired(user.getId());
  }

  private void writeExpiredResponse(HttpServletResponse response, String path) throws IOException {
    response.setStatus(HttpServletResponse.SC_FORBIDDEN);
    response.setContentType("application/json");
    response.getWriter().write(
        objectMapper.writeValueAsString(
            ErrorResponse.of(HttpServletResponse.SC_FORBIDDEN, "Forbidden",
                "Session expired", path)
        )
    );
  }
}
