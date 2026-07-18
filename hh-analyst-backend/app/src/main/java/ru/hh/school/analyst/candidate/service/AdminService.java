package ru.hh.school.analyst.candidate.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import ru.hh.school.analyst.candidate.dto.CreateAdminRequest;
import ru.hh.school.analyst.candidate.dto.UserShortResponse;
import ru.hh.school.analyst.candidate.entity.Role;
import ru.hh.school.analyst.candidate.entity.Status;
import ru.hh.school.analyst.candidate.entity.User;
import ru.hh.school.analyst.candidate.exception.UserAlreadyExistsException;
import ru.hh.school.analyst.candidate.repository.UserRepository;

import java.util.Locale;

@Service
public class AdminService {

  private static final Logger logger =
      LoggerFactory.getLogger(AdminService.class);

  private final UserRepository userRepository;
  private final PasswordEncoder passwordEncoder;

  public AdminService(UserRepository userRepository, PasswordEncoder passwordEncoder) {
    this.userRepository = userRepository;
    this.passwordEncoder = passwordEncoder;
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

    admin.setPassword(passwordEncoder.encode(request.password()));

    try {
      userRepository.saveAndFlush(admin);
    } catch (DataIntegrityViolationException exception) {
      throw new UserAlreadyExistsException("User with email " + email + " already exists");
    }

    logger.atInfo()
        .addKeyValue("userId", admin.getId())
        .addKeyValue("email", admin.getEmail())
        .log("Created administrator");

    return new UserShortResponse(admin.getId(), admin.getEmail());
  }

  private String normalizeEmail(String email) {
    return email.trim().toLowerCase(Locale.ROOT);
  }
}
