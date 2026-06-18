package ru.hh.school.analyst.candidate.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.authentication.ott.GenerateOneTimeTokenRequest;
import org.springframework.security.authentication.ott.OneTimeToken;
import org.springframework.security.authentication.ott.OneTimeTokenService;
import org.springframework.stereotype.Service;
import org.springframework.web.util.UriComponentsBuilder;
import ru.hh.school.analyst.mail.MailService;
import ru.hh.school.analyst.mail.dto.MailMessage;

import java.time.Duration;
import java.util.List;

@Service
public class MagicLinkService {
    private static final Logger logger = LoggerFactory.getLogger(MagicLinkService.class);
    private final OneTimeTokenService tokenService;
    private final UserService userService;
    private final MailService mailService;

    private final int days;
    private final String frontUrl;

    public MagicLinkService(OneTimeTokenService tokenService, UserService userService, MailService mailService, @Value("${app.token.durability}") int days, @Value("${app.base-url}") String baseUrl) {
        this.tokenService = tokenService;
        this.userService = userService;
        this.mailService = mailService;
        this.days = days;
        this.frontUrl = normalizeBaseUrl(baseUrl);
    }

    public void processLinks(List<String> emails){
        for (String email : emails) {
            userService.createIfNotExists(email);
            var generateTokenRequest =  new GenerateOneTimeTokenRequest(email, Duration.ofDays(days));

            OneTimeToken token = tokenService.generate(generateTokenRequest);
            String url = UriComponentsBuilder.fromUriString(frontUrl)
                    .path("/api/auth/magicLink")
                    .queryParam("token", token)
                    .toUriString();

            var mailMessage = new MailMessage(email, "Invite link", url);
            mailService.send(mailMessage);
            logger.atInfo().addKeyValue("email", email).log("Magic link sent");
        }
    }

    private static String normalizeBaseUrl(String url) {
        return url.endsWith("/") ? url.substring(0, url.length() - 1) : url;
    }
}
