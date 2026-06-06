package ru.hh.school.analyst.candidate.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.authentication.ott.GenerateOneTimeTokenRequest;
import org.springframework.security.authentication.ott.OneTimeToken;
import org.springframework.security.authentication.ott.OneTimeTokenService;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.util.List;

@Service
public class MagicLinkService {
    private static final Logger logger = LoggerFactory.getLogger(MagicLinkService.class);
    private final OneTimeTokenService tokenService;
    private final UserService userService;

    private final int days;
    private final String frontUrl;

    public MagicLinkService(OneTimeTokenService tokenService, UserService userService, @Value("${app.token.durability}") int days, @Value("${app.front-url}") String frontUrl) {
        this.tokenService = tokenService;
        this.userService = userService;
        this.days = days;
        this.frontUrl = frontUrl;
    }

    public void processLinks(List<String> emails){
        for (String email : emails) {
            userService.createIfNotExists(email);
            var generateTokenRequest =  new GenerateOneTimeTokenRequest(email, Duration.ofDays(days));

            OneTimeToken token = tokenService.generate(generateTokenRequest);
            String url = normalizeBaseUrl(frontUrl) + "/magic-link?token=" + token.getTokenValue();
            logger.atInfo().addKeyValue("email", email).addKeyValue("url", url).log("Magic link sent");
        }
    }

    private static String normalizeBaseUrl(String url) {
        return url.endsWith("/") ? url.substring(0, url.length() - 1) : url;
    }
}
