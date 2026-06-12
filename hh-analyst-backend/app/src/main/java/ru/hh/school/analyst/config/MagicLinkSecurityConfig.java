package ru.hh.school.analyst.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.web.SecurityFilterChain;
import ru.hh.school.analyst.exception.SecurityExceptionHandler;

@Configuration
public class MagicLinkSecurityConfig {
    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http, SecurityExceptionHandler exceptionHandler) throws Exception {
        http
                .csrf(csrf -> csrf.disable())
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers("/swagger-ui/**", "/v3/api-docs/**").permitAll()
                        .requestMatchers("/api/users/admins", "/api/magicLinks/send", "/api/admin/**").hasRole("ADMIN")
                        .anyRequest().authenticated()
                )
                .oneTimeTokenLogin(ott -> ott
                        .tokenGenerationSuccessHandler((request, response, token) -> {})
                        .loginProcessingUrl("/api/auth/magicLink")
                        .defaultSuccessUrl("/api/profile/complete")
                )
                .exceptionHandling(ex -> ex
                        .authenticationEntryPoint(exceptionHandler)
                        .accessDeniedHandler(exceptionHandler)
                );
        return http.build();
    }
}
