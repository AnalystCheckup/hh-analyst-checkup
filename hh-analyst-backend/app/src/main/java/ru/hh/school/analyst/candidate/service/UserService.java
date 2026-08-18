package ru.hh.school.analyst.candidate.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;
import ru.hh.school.analyst.candidate.dto.UserResponse;
import ru.hh.school.analyst.candidate.entity.Role;
import ru.hh.school.analyst.candidate.entity.SelectionResult;
import ru.hh.school.analyst.candidate.entity.Status;
import ru.hh.school.analyst.candidate.entity.User;
import ru.hh.school.analyst.candidate.exception.CandidateDisableException;
import ru.hh.school.analyst.candidate.exception.CandidateNameLockedException;
import ru.hh.school.analyst.candidate.exception.CandidateSelectionResultException;
import ru.hh.school.analyst.candidate.exception.UserNotFoundException;
import ru.hh.school.analyst.candidate.repository.UserRepository;
import ru.hh.school.analyst.university.entity.University;
import ru.hh.school.analyst.university.exception.UniversityNotFoundException;
import ru.hh.school.analyst.university.repository.UniversityRepository;

import java.time.Instant;
import java.time.LocalDate;
import java.util.EnumSet;
import java.util.Set;

@Service
public class UserService implements UserDetailsService {
    private static final Logger logger = LoggerFactory.getLogger(UserService.class);
    private static final Set<SelectionResult> MANUALLY_ASSIGNABLE_RESULTS =
            EnumSet.of(SelectionResult.PASS, SelectionResult.REJECT, SelectionResult.PENDING);
    private final UserRepository userRepository;
    private final UniversityRepository universityRepository;
    private final PasswordEncoder passwordEncoder;

    public UserService(UserRepository userRepository, UniversityRepository universityRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.universityRepository = universityRepository;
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
            newUser.setSelectionResult(SelectionResult.NOT_SUBMITTED);
            userRepository.save(newUser);
            logger.atInfo().addKeyValue("email", email).log("Created new user");
            return newUser;
        });
    }

    @Transactional
    public User getByIdAndExpireIfNeeded(Long userId) {User user = getByIdOrThrow(userId);
        if (user.getRole() == Role.CANDIDATE && user.getStatus() != Status.EXPIRED && isTokenExpired(user)) {
            user.setStatus(Status.EXPIRED);
            logger.atInfo().addKeyValue("userId", userId).log("Candidate token expired");
        }
        return user;
    }

    private boolean isTokenExpired(User user) {
        return user.getTokenExpiresAt() == null || !user.getTokenExpiresAt().isAfter(Instant.now());
    }

    @Transactional
    public void updateProfile(String email, String firstName, String lastName, String middleName, String password, LocalDate birthDate, Long universityId) {
        User user = userRepository.findByEmail(email).orElseThrow(() -> new UsernameNotFoundException(email));

        if (user.getRole() == Role.CANDIDATE && isNameChanged(user, firstName, lastName)) {
            throw new CandidateNameLockedException("First name and last name cannot be changed once set");
        }

        user.setFirstName(firstName);
        user.setLastName(lastName);
        user.setMiddleName(normalizeNullableText(middleName));

        if (user.getRole() == Role.CANDIDATE) {
            user.setBirthDate(birthDate);
            user.setUniversityId(resolveUniversityId(universityId));
        }

        if (password != null && user.isAdmin()) {
            user.setPassword(passwordEncoder.encode(password));
        }

        user.setStatus(Status.COMPLETED);
    }

    public User getByIdOrThrow(Long id) {
        return userRepository.findById(id)
            .orElseThrow(() -> new UserNotFoundException("User not found"));
    }

    @Transactional(readOnly = true)
    public UserResponse getUserResponse(Long id) {
        User user = getByIdOrThrow(id);
        return UserResponse.from(user, resolveUniversityName(user.getUniversityId()));
    }

    @Transactional
    public void updateSelectionResult(Long userId, SelectionResult selectionResult) {
        User user = getByIdOrThrow(userId);

        if (user.getRole() != Role.CANDIDATE) {
            throw new CandidateSelectionResultException("Selection result can be assigned only to a candidate");
        }

        if (!MANUALLY_ASSIGNABLE_RESULTS.contains(selectionResult)) {
            throw new CandidateSelectionResultException("Only PASS, REJECT or PENDING can be assigned manually");
        }

        if (selectionResult == SelectionResult.PENDING && user.getSelectionResult() == SelectionResult.NOT_SUBMITTED) {
            throw new CandidateSelectionResultException("Candidate cannot be moved to PENDING before submission");
        }

        user.setSelectionResult(selectionResult);

        logger.atInfo()
            .addKeyValue("userId", userId)
            .addKeyValue("selectionResult", selectionResult)
            .log("Updated candidate selection result");
    }

    @Transactional
    public void disableCandidate(Long candidateId) {
        User user = getByIdOrThrow(candidateId);

        if (user.getRole() != Role.CANDIDATE) {
            throw new CandidateDisableException("Cannot disable a non-candidate account");
        }

        user.setStatus(Status.DISABLED);

        logger.atInfo()
            .addKeyValue("userId", candidateId)
            .log("Disabled candidate");
    }

    private Long resolveUniversityId(Long universityId) {
        if (universityId == null) {
            return null;
        }

        if (!universityRepository.existsById(universityId)) {
            throw new UniversityNotFoundException("University with id " + universityId + " not found");
        }

        return universityId;
    }

    private String resolveUniversityName(Long universityId) {
        if (universityId == null) {
            return null;
        }

        return universityRepository.findById(universityId).map(University::getName).orElse(null);
    }

    private boolean isNameChanged(User user, String firstName, String lastName) {
        return StringUtils.hasText(user.getFirstName()) && StringUtils.hasText(user.getLastName())
            && (!user.getFirstName().equals(firstName) || !user.getLastName().equals(lastName));
    }

    private String normalizeNullableText(String value) {
        if (value == null) {
            return null;
        }
        String normalized = value.trim();
        return normalized.isEmpty() ? null : normalized;
    }
}
