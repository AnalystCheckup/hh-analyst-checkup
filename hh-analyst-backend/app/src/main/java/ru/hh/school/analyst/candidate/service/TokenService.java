package ru.hh.school.analyst.candidate.service;

import org.jspecify.annotations.Nullable;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.ott.OneTimeToken;
import org.springframework.security.authentication.ott.OneTimeTokenService;
import org.springframework.security.authentication.ott.GenerateOneTimeTokenRequest;
import org.springframework.security.authentication.ott.DefaultOneTimeToken;
import org.springframework.security.authentication.ott.OneTimeTokenAuthenticationToken;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import ru.hh.school.analyst.assignment.service.CandidateTaskAssignmentService;
import ru.hh.school.analyst.candidate.entity.User;
import ru.hh.school.analyst.candidate.repository.UserRepository;

import java.security.SecureRandom;
import java.time.Instant;
import java.util.Base64;

@Service
public class TokenService implements OneTimeTokenService {
    private static final Logger logger = LoggerFactory.getLogger(TokenService.class);
    private final UserRepository userRepository;
    private final CandidateTaskAssignmentService assignmentService;
    private static final SecureRandom SECURE_RANDOM = new SecureRandom();

    public TokenService(UserRepository userRepository, CandidateTaskAssignmentService assignmentService) {
        this.userRepository = userRepository;
        this.assignmentService = assignmentService;
    }

    @Override
    @Transactional
    public OneTimeToken generate(GenerateOneTimeTokenRequest request) {
        String email = request.getUsername();
        User user = userRepository.findByEmail(email).orElseThrow(() ->
                new BadCredentialsException("User not found"));

        String tokenValue = generateToken();
        Instant expiresAt = Instant.now().plus(request.getExpiresIn());

        user.setTokenValue(tokenValue);
        user.setTokenExpiresAt(expiresAt);
        userRepository.save(user);

        logger.atInfo().addKeyValue("email", email).log("Created token");
        return new DefaultOneTimeToken(tokenValue, email, expiresAt);
    }

    @Override
    public @Nullable OneTimeToken consume(OneTimeTokenAuthenticationToken authenticationToken) {
        User user = userRepository.findByTokenValue(authenticationToken.getTokenValue())
                .orElseThrow(() -> new BadCredentialsException("Invalid token"));

        if (user.getTokenExpiresAt().isBefore(Instant.now())) {
            throw new BadCredentialsException("Expired token");
        }

        logger.atInfo().log("Consumed token");
        assignmentService.assignTasksIfNeeded(user);
        return new DefaultOneTimeToken(user.getTokenValue(), user.getEmail(), user.getTokenExpiresAt());
    }

    private static String generateToken() {
        byte[] tokenBytes = new byte[32];
        SECURE_RANDOM.nextBytes(tokenBytes);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(tokenBytes);
    }
}
