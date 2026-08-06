package ru.hh.school.analyst.storage.service;

import io.minio.BucketExistsArgs;
import io.minio.GetObjectArgs;
import io.minio.GetPresignedObjectUrlArgs;
import io.minio.MakeBucketArgs;
import io.minio.MinioClient;
import io.minio.PutObjectArgs;
import io.minio.RemoveObjectArgs;
import io.minio.http.Method;
import jakarta.annotation.PostConstruct;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import ru.hh.school.analyst.config.properties.MinioProperties;
import ru.hh.school.analyst.storage.exception.FileStorageException;
import ru.hh.school.analyst.storage.util.FilenameSanitizer;

import java.io.InputStream;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.Map;
import java.util.concurrent.TimeUnit;

@Service
public class FileStorageService {

    public static final String DEFAULT_CONTENT_TYPE = "application/octet-stream";

    private final MinioClient minioClient;
    private final MinioClient minioPresignClient;
    private final MinioProperties properties;

    public FileStorageService(MinioClient minioClient, MinioClient minioPresignClient, MinioProperties properties) {
        this.minioClient = minioClient;
        this.minioPresignClient = minioPresignClient;
        this.properties = properties;
    }

    @PostConstruct
    public void ensureBucketExists() {
        try {
            boolean exists = minioClient.bucketExists(BucketExistsArgs.builder()
                    .bucket(properties.bucket())
                    .build());
            if (!exists) {
                minioClient.makeBucket(MakeBucketArgs.builder()
                        .bucket(properties.bucket())
                        .build());
            }
        } catch (Exception e) {
            throw new FileStorageException("Failed to check/create bucket in MinIO", e);
        }
    }

    public void upload(String storageKey, MultipartFile file) {
        String contentType = file.getContentType() != null ? file.getContentType() : DEFAULT_CONTENT_TYPE;
        try (var inputStream = file.getInputStream()) {
            minioClient.putObject(PutObjectArgs.builder()
                    .bucket(properties.bucket())
                    .object(storageKey)
                    .stream(inputStream, file.getSize(), -1L)
                    .contentType(contentType)
                    .build());
        } catch (Exception e) {
            throw new FileStorageException("Failed to upload file to MinIO", e);
        }
    }

    public String getPresignedUrl(String fileName, String originalName) {
        try {
            return minioPresignClient.getPresignedObjectUrl(GetPresignedObjectUrlArgs.builder()
                    .method(Method.GET)
                    .bucket(properties.bucket())
                    .object(fileName)
                    .expiry(properties.presignedUrlExpiryDays(), TimeUnit.DAYS)
                    .extraQueryParams(Map.of("response-content-disposition", contentDisposition(originalName)))
                    .build());
        } catch (Exception e) {
            throw new FileStorageException("Failed to get presigned URL from MinIO", e);
        }
    }

    private static String contentDisposition(String originalName) {
        String asciiFallback = FilenameSanitizer.sanitize(originalName);
        String encoded = URLEncoder.encode(originalName, StandardCharsets.UTF_8).replace("+", "%20");
        return "attachment; filename=\"%s\"; filename*=UTF-8''%s".formatted(asciiFallback, encoded);
    }

    /**
     * Возвращает поток содержимого файла. Вызывающий код обязан закрыть поток
     * (например, через try-with-resources).
     */
    public InputStream download(String storageKey) {
        try {
            return minioClient.getObject(GetObjectArgs.builder()
                    .bucket(properties.bucket())
                    .object(storageKey)
                    .build());
        } catch (Exception e) {
            throw new FileStorageException("Failed to download file from MinIO", e);
        }
    }

    public void delete(String fileName) {
        try {
            minioClient.removeObject(RemoveObjectArgs.builder()
                    .bucket(properties.bucket())
                    .object(fileName)
                    .build());
        } catch (Exception e) {
            throw new FileStorageException("Failed to delete file from MinIO", e);
        }
    }
}
