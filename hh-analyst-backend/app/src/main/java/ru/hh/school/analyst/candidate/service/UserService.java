package ru.hh.school.analyst.candidate.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import ru.hh.school.analyst.candidate.entity.Role;
import ru.hh.school.analyst.candidate.entity.SelectionResult;
import ru.hh.school.analyst.candidate.entity.Status;
import ru.hh.school.analyst.candidate.entity.User;
import ru.hh.school.analyst.candidate.exception.BirthDateRequiredException;
import ru.hh.school.analyst.candidate.exception.CandidateSelectionResultException;
import ru.hh.school.analyst.candidate.exception.UserNotFoundException;
import ru.hh.school.analyst.candidate.repository.UserRepository;

import java.time.Instant;
import java.time.LocalDate;

@Service
public class UserService implements UserDetailsService {
    private static final Logger logger = LoggerFactory.getLogger(UserService.class);
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public UserService(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {
        return userRepository.findByEmail(username)
                .orElseThrow(() -> new UsernameNotFoundException(username));
    }

    @Transactional
    public User createIfNotExists(String email) {
        return userRepository.findByEmail(email).orElseGet(() -> {
            User newUser = new User(email, null, null, Role.CANDIDATE, Status.INVITED, null, null);
            newUser.setSelectionResult(SelectionResult.PENDING);
            userRepository.save(newUser);
            logger.atInfo().addKeyValue("email", email).log("Created new user");
            return newUser;
        });
    }

    @Transactional
    public boolean checkAndExpireIfNeeded(Long userId) {
        return userRepository.findById(userId)
            .map(user -> {
                if (user.getRole() != Role.CANDIDATE) {
                    return false;
                }
                if (user.getTokenExpiresAt() == null || user.getTokenExpiresAt().isBefore(Instant.now())) {
                    user.setStatus(Status.EXPIRED);
                    return true;
                }
                return false;
            })
            .orElse(false);
    }

    @Transactional
    public void updateProfile(String email, String firstName, String lastName, String password, LocalDate birthDate, String university) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new UsernameNotFoundException(email));
        user.setFirstName(firstName);
        user.setLastName(lastName);

        if (user.getRole() == Role.CANDIDATE) {
            validateCandidateProfile(birthDate);
            user.setBirthDate(birthDate);
            user.setUniversity(normalizeUniversity(university));
        }

        if (password != null && user.getRole() == Role.ADMIN) {
            user.setPassword(passwordEncoder.encode(password));
        }

        user.setStatus(Status.COMPLETED);
    }

    public User getByIdOrThrow(Long id) {
        return userRepository.findById(id)
            .orElseThrow(() -> new UserNotFoundException("User not found"));
    }

    @Transactional
    public void updateSelectionResult(Long userId, SelectionResult selectionResult) {
        User user = getByIdOrThrow(userId);

        if (user.getRole() != Role.CANDIDATE) {
            throw new CandidateSelectionResultException("Selection result can be assigned only to a candidate");
        }

        user.setSelectionResult(selectionResult);

        logger.atInfo()
            .addKeyValue("userId", userId)
            .addKeyValue("selectionResult", selectionResult)
            .log("Updated candidate selection result");
    }

    private void validateCandidateProfile(LocalDate birthDate) {
        if (birthDate == null) {
            throw new BirthDateRequiredException("Birth date is required");
        }
    }

    private String normalizeUniversity(String university) {
        if (university == null) {
            return null;
        }
        String normalized = university.trim();
        return normalized.isEmpty() ? null : normalized;
    }
}
