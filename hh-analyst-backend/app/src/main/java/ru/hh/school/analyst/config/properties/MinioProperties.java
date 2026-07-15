package ru.hh.school.analyst.config.properties;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "minio")
public record MinioProperties(String url, String publicUrl, String region, String accessKey, String secretKey, String bucket, int presignedUrlExpiryDays) {
}
