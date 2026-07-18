package ru.hh.school.analyst.config;

import org.springframework.security.authentication.AuthenticationProvider;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import ru.hh.school.analyst.candidate.entity.Role;
import ru.hh.school.analyst.candidate.entity.User;
import ru.hh.school.analyst.candidate.repository.UserRepository;

@Component
public class AdminPasswordAuthenticationProvider
    implements AuthenticationProvider {

  private static final String INVALID_CREDENTIALS = "Invalid email or password";

  private final UserRepository userRepository;
  private final PasswordEncoder passwordEncoder;

  public AdminPasswordAuthenticationProvider(UserRepository userRepository, PasswordEncoder passwordEncoder) {
    this.userRepository = userRepository;
    this.passwordEncoder = passwordEncoder;
  }

  @Override
  public Authentication authenticate(Authentication authentication) throws AuthenticationException {
    String email = authentication.getName().trim();
    String rawPassword = authentication.getCredentials() == null ? "" : authentication.getCredentials().toString();

    User user = userRepository.findByEmailIgnoreCase(email)
        .orElseThrow(() -> new BadCredentialsException(INVALID_CREDENTIALS));

    if (user.getRole() != Role.ADMIN || user.getPassword() == null || !passwordEncoder.matches(rawPassword, user.getPassword())) {
      throw new BadCredentialsException(INVALID_CREDENTIALS);
    }

    return UsernamePasswordAuthenticationToken.authenticated(user, null, user.getAuthorities());
  }

  @Override
  public boolean supports(Class<?> authenticationType) {
    return UsernamePasswordAuthenticationToken.class.isAssignableFrom(authenticationType);
  }
}
