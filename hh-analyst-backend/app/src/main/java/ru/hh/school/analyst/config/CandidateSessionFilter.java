package ru.hh.school.analyst.config;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpSession;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpMethod;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;
import ru.hh.school.analyst.candidate.entity.Role;
import ru.hh.school.analyst.candidate.entity.Status;
import ru.hh.school.analyst.candidate.entity.User;
import ru.hh.school.analyst.candidate.service.UserService;
import ru.hh.school.analyst.exception.SecurityExceptionHandler;

import java.io.IOException;
import java.util.Set;

@Component
public class CandidateSessionFilter extends OncePerRequestFilter {

  private static final Logger log = LoggerFactory.getLogger(CandidateSessionFilter.class);

  private static final String PROFILE_PATH = "/api/profile";
  private static final String COMPLETE_PROFILE_PATH = "/api/profile/complete";
  private static final String UPDATE_PROFILE_PATH = "/api/profile/update";
  private static final String LOGOUT_PATH = "/logout";
  private static final Set<String> PUBLIC_PATH_PREFIXES = Set.of(
      "/swagger-ui", "/v3/api-docs", "/api/auth"
  );

  private final UserService userService;
  private final SecurityExceptionHandler securityExceptionHandler;

  public CandidateSessionFilter(UserService userService, SecurityExceptionHandler securityExceptionHandler) {
    this.userService = userService;
    this.securityExceptionHandler = securityExceptionHandler;
  }

  @Override
  protected boolean shouldNotFilter(HttpServletRequest request) {
    if (HttpMethod.OPTIONS.matches(request.getMethod())) {
      return true;
    }
    String path = request.getServletPath();

    return PUBLIC_PATH_PREFIXES.stream().anyMatch(path::startsWith);
  }

  @Override
  protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain) throws ServletException, IOException {

    Authentication authentication = SecurityContextHolder.getContext().getAuthentication();

    if (authentication == null || !(authentication.getPrincipal() instanceof User principal)) {

      filterChain.doFilter(request, response);
      return;
    }

    User currentUser = userService.getByIdAndExpireIfNeeded(principal.getId());

    if (!currentUser.isEnabled()) {
      invalidateSession(request);

      log.info("Session terminated for disabled account: userId={}", currentUser.getId());

      securityExceptionHandler.writeForbidden(
          response,
          "Account is disabled",
          request.getRequestURI()
      );
      return;
    }

    if (currentUser.isAdmin() && currentUser.isPasswordChangeRequired() && !isPasswordChangeRequest(request)) {

      log.info("Access denied for admin with pending password change: userId={}", currentUser.getId());

      securityExceptionHandler.writeForbidden(
          response,
          "Password change is required",
          request.getRequestURI()
      );
      return;
    }

    if (currentUser.getRole() != Role.CANDIDATE) {
      filterChain.doFilter(request, response);
      return;
    }

    if (currentUser.getStatus() == Status.EXPIRED) {
      invalidateSession(request);

      log.info("Session expired for candidate: userId={}", currentUser.getId());

      securityExceptionHandler.writeUnauthorized(
          response,
          "Session expired",
          request.getRequestURI()
      );
      return;
    }

    if (currentUser.getStatus() != Status.COMPLETED && !isRegistrationRequest(request)) {

      log.info(
          "Access denied for candidate with incomplete registration: userId={}, path={}",
          currentUser.getId(),
          request.getRequestURI()
      );

      securityExceptionHandler.writeForbidden(
          response,
          "Profile registration is not completed",
          request.getRequestURI()
      );
      return;
    }

    filterChain.doFilter(request, response);
  }

  private boolean isRegistrationRequest(HttpServletRequest request) {
    String path = request.getServletPath();
    String method = request.getMethod();

    return isGetProfile(method, path) || isCompleteProfile(method, path) || isLogout(method, path);
  }

  private boolean isPasswordChangeRequest(HttpServletRequest request) {
    String path = request.getServletPath();
    String method = request.getMethod();

    return isGetProfile(method, path) || isCompleteProfile(method, path) || isUpdateProfile(method, path) || isLogout(method, path);
  }

  private boolean isGetProfile(String method, String path) {
    return HttpMethod.GET.matches(method) && PROFILE_PATH.equals(path);
  }

  private boolean isCompleteProfile(String method, String path) {
    return HttpMethod.POST.matches(method) && COMPLETE_PROFILE_PATH.equals(path);
  }

  private boolean isUpdateProfile(String method, String path) {
    return HttpMethod.PATCH.matches(method) && UPDATE_PROFILE_PATH.equals(path);
  }

  private boolean isLogout(String method, String path) {
    return HttpMethod.POST.matches(method) && LOGOUT_PATH.equals(path);
  }

  private void invalidateSession(HttpServletRequest request) {
    SecurityContextHolder.clearContext();
    HttpSession session = request.getSession(false);

    if (session != null) {
      session.invalidate();
    }
  }
}
