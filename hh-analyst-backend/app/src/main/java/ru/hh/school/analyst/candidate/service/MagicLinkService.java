package ru.hh.school.analyst.candidate.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.security.authentication.ott.GenerateOneTimeTokenRequest;
import org.springframework.security.authentication.ott.OneTimeToken;
import org.springframework.security.authentication.ott.OneTimeTokenService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.util.UriComponentsBuilder;
import ru.hh.school.analyst.assignment.service.CandidateTaskAssignmentService;
import ru.hh.school.analyst.candidate.dto.UserShortResponse;
import ru.hh.school.analyst.candidate.entity.User;
import ru.hh.school.analyst.mail.dto.MailMessage;
import ru.hh.school.analyst.setting.dto.SettingsSnapshot;
import ru.hh.school.analyst.setting.entity.SelectionStatus;
import ru.hh.school.analyst.setting.entity.SettingKey;
import ru.hh.school.analyst.setting.exception.SelectionNotStartedException;
import ru.hh.school.analyst.setting.exception.SettingNotFoundException;
import ru.hh.school.analyst.setting.service.SettingService;
import ru.hh.school.analyst.storage.exception.FileProcessingException;
import ru.hh.school.analyst.storage.service.FileTypeValidator;

import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class MagicLinkService {
    private static final Logger logger = LoggerFactory.getLogger(MagicLinkService.class);
    private final OneTimeTokenService tokenService;
    private final UserService userService;
    private final FileTypeValidator fileTypeValidator;
    private final ApplicationEventPublisher eventPublisher;
    private final SettingService settingService;
    private final CandidateTaskAssignmentService assignmentService;

    private final String frontUrl;

    public MagicLinkService(OneTimeTokenService tokenService, UserService userService, FileTypeValidator fileTypeValidator, ApplicationEventPublisher eventPublisher, SettingService settingService, CandidateTaskAssignmentService assignmentService, @Value("${app.token.durability}") int days, @Value("${app.front-url}") String frontUrl) {
        this.tokenService = tokenService;
        this.userService = userService;
        this.fileTypeValidator = fileTypeValidator;
        this.eventPublisher = eventPublisher;
        this.settingService = settingService;
        this.assignmentService = assignmentService;
        this.frontUrl = normalizeBaseUrl(frontUrl);
    }

    @Transactional
    public List<UserShortResponse> processLinks(List<String> emails) {
        SettingsSnapshot settingsSnapshot = settingService.getSettings();
        if (settingsSnapshot.status() != SelectionStatus.ACTIVE) {
            throw new SelectionNotStartedException("Selection has not started");
        }
        Instant now = Instant.now();
        settingService.validateSettings(settingsSnapshot, now);

        Duration duration = Duration.between(now, settingsSnapshot.deadline());
        List<UserShortResponse> users = new ArrayList<>();

        for (String email : emails) {
            User user = userService.createIfNotExists(email);
            assignmentService.assignTasksIfNeeded(user);
            var generateTokenRequest = new GenerateOneTimeTokenRequest(email, duration);

            OneTimeToken token = tokenService.generate(generateTokenRequest);
            String url = UriComponentsBuilder.fromUriString(frontUrl)
                    .path("/magic-link")
                    .queryParam("token", token.getTokenValue())
                    .toUriString();

            String text = String.format("""
                    Здравствуйте!

                    Воспользуйтесь этой ссылкой для доступа к личному кабинету: %s

                    Если вы не запрашивали это письмо, пожалуйста, проигнорируйте его!
                    """, url);

            var mailMessage = new MailMessage(email, "Invite link", text);
            eventPublisher.publishEvent(mailMessage);
            users.add(new UserShortResponse(user.getId(), email));
        }
        return users;
    }

    @Transactional
    public List<UserShortResponse> processLinksFile(MultipartFile file) {
        fileTypeValidator.validateEmailsFile(file);

        try (BufferedReader reader = new BufferedReader(new InputStreamReader(file.getInputStream()))) {
            List<String> emails = reader.lines()
                .map(String::trim)
                .filter(line -> !line.isBlank())
                .filter(line -> line.contains("@"))
                .collect(Collectors.toList());

            logger.info("Read {} addresses from file {}", emails.size(), file.getOriginalFilename());
            return processLinks(emails);
        }
        catch (IOException e) {
            logger.error("File reading error {}: {}", file.getOriginalFilename(), e.getMessage(), e);
            throw new FileProcessingException("Cannot read file: " + file.getOriginalFilename());
        }
    }

    private static String normalizeBaseUrl(String url) {
        return url.endsWith("/") ? url.substring(0, url.length() - 1) : url;
    }
}
