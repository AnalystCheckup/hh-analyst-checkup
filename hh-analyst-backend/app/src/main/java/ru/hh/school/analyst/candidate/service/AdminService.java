package ru.hh.school.analyst.candidate.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import ru.hh.school.analyst.candidate.dto.AdminResponse;
import ru.hh.school.analyst.candidate.dto.CreateAdminRequest;
import ru.hh.school.analyst.candidate.dto.UserShortResponse;
import ru.hh.school.analyst.candidate.entity.Role;
import ru.hh.school.analyst.candidate.entity.Status;
import ru.hh.school.analyst.candidate.entity.User;
import ru.hh.school.analyst.candidate.exception.AdminDisableException;
import ru.hh.school.analyst.candidate.exception.UserAlreadyExistsException;
import ru.hh.school.analyst.candidate.exception.UserNotFoundException;
import ru.hh.school.analyst.candidate.repository.UserRepository;
import ru.hh.school.analyst.candidate.util.PasswordGenerator;
import ru.hh.school.analyst.mail.dto.MailMessage;

import java.util.List;
import java.util.Locale;
import java.util.Set;

@Service
public class AdminService {

  private static final Logger logger =
      LoggerFactory.getLogger(AdminService.class);
  private static final Set<Role> ADMIN_ROLES = Set.of(Role.ADMIN, Role.SUPER_ADMIN);

  private final UserRepository userRepository;
  private final PasswordEncoder passwordEncoder;
  private final ApplicationEventPublisher eventPublisher;

  public AdminService(UserRepository userRepository, PasswordEncoder passwordEncoder, ApplicationEventPublisher eventPublisher) {
    this.userRepository = userRepository;
    this.passwordEncoder = passwordEncoder;
    this.eventPublisher = eventPublisher;
  }

  @Transactional
  public UserShortResponse createAdmin(CreateAdminRequest request) {
    String email = normalizeEmail(request.email());

    if (userRepository.findByEmailIgnoreCase(email).isPresent()) {
      throw new UserAlreadyExistsException("User with email " + email + " already exists");
    }

    User admin = new User(
        email,
        request.firstName().trim(),
        request.lastName().trim(),
        Role.ADMIN,
        Status.COMPLETED,
        null,
        null
    );

    String generatedPassword = PasswordGenerator.generate();
    admin.setPassword(passwordEncoder.encode(generatedPassword));
    admin.setPasswordChangeRequired(true);

    try {
      userRepository.saveAndFlush(admin);
    } catch (DataIntegrityViolationException exception) {
      throw new UserAlreadyExistsException("User with email " + email + " already exists");
    }

    logger.atInfo()
        .addKeyValue("userId", admin.getId())
        .addKeyValue("email", admin.getEmail())
        .log("Created administrator");

    String text = String.format("""
        Здравствуйте!

        Для вас создана учётная запись администратора.
        Email: %s
        Пароль: %s

        При первом входе потребуется сменить этот пароль.
        """, admin.getEmail(), generatedPassword);
    eventPublisher.publishEvent(new MailMessage(admin.getEmail(), "Учётная запись администратора создана", text));

    return new UserShortResponse(admin.getId(), admin.getEmail());
  }

  @Transactional(readOnly = true)
  public List<AdminResponse> getAdmins() {
    return userRepository.findByRoleInOrderByIdAsc(ADMIN_ROLES).stream()
        .map(AdminResponse::from)
        .toList();
  }

  @Transactional
  public AdminResponse disableAdmin(Long targetId, User caller) {
    User target = getAdminOrThrow(targetId);

    if (target.getId().equals(caller.getId())) {
      throw new AdminDisableException("Cannot disable your own account");
    }
    if (target.getRole() == Role.SUPER_ADMIN) {
      throw new AdminDisableException("Cannot disable a super admin");
    }

    target.setStatus(Status.DISABLED);

    logger.atInfo()
        .addKeyValue("userId", target.getId())
        .addKeyValue("actorId", caller.getId())
        .log("Disabled administrator");

    return AdminResponse.from(target);
  }

  @Transactional
  public AdminResponse enableAdmin(Long targetId) {
    User target = getAdminOrThrow(targetId);

    target.setStatus(Status.COMPLETED);

    logger.atInfo()
        .addKeyValue("userId", target.getId())
        .log("Enabled administrator");

    return AdminResponse.from(target);
  }

  private User getAdminOrThrow(Long id) {
    User user = userRepository.findById(id)
        .orElseThrow(() -> new UserNotFoundException("Admin with id " + id + " not found"));

    if (!ADMIN_ROLES.contains(user.getRole())) {
      throw new UserNotFoundException("Admin with id " + id + " not found");
    }

    return user;
  }

  private String normalizeEmail(String email) {
    return email.trim().toLowerCase(Locale.ROOT);
  }
}
