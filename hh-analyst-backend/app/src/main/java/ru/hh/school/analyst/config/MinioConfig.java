package ru.hh.school.analyst.config;

import io.minio.MinioClient;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import ru.hh.school.analyst.config.properties.MinioProperties;

@Configuration
@EnableConfigurationProperties(MinioProperties.class)
public class MinioConfig {

    /**
     * Used for actual object operations (put/get/delete/bucketExists), reachable only
     * from inside the docker network via the internal service hostname.
     */
    @Bean
    public MinioClient minioClient(MinioProperties properties) {
        return MinioClient.builder()
                .endpoint(properties.url())
                .credentials(properties.accessKey(), properties.secretKey())
                .build();
    }

    /**
     * Signs presigned URLs for browsers, so it targets the public host. Region is set
     * explicitly so the SDK doesn't try to auto-detect it by calling that same host.
     */
    @Bean
    public MinioClient minioPresignClient(MinioProperties properties) {
        return MinioClient.builder()
                .endpoint(properties.publicUrl())
                .region(properties.region())
                .credentials(properties.accessKey(), properties.secretKey())
                .build();
    }
}
