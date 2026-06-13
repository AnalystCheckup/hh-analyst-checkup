package ru.hh.school.analyst.storage.service;

import io.minio.BucketExistsArgs;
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

import java.util.UUID;
import java.util.concurrent.TimeUnit;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Service
public class FileStorageService {

    private static final String DEFAULT_CONTENT_TYPE = "application/octet-stream";
    private static final Pattern EXTENSION_PATTERN = Pattern.compile("\\.[a-zA-Z0-9]{1,10}$");
    private static final int PRESIGNED_URL_EXPIRY_DAYS = 7;

    private final MinioClient minioClient;
    private final MinioProperties properties;

    public FileStorageService(MinioClient minioClient, MinioProperties properties) {
        this.minioClient = minioClient;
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

    public String upload(MultipartFile file) {
        String fileName = generateFileName(file.getOriginalFilename());
        String contentType = file.getContentType() != null ? file.getContentType() : DEFAULT_CONTENT_TYPE;
        try (var inputStream = file.getInputStream()) {
            minioClient.putObject(PutObjectArgs.builder()
                    .bucket(properties.bucket())
                    .object(fileName)
                    .stream(inputStream, file.getSize(), -1L)
                    .contentType(contentType)
                    .build());
        } catch (Exception e) {
            throw new FileStorageException("Failed to upload file to MinIO", e);
        }
        return fileName;
    }

    public String getPresignedUrl(String fileName) {
        try {
            return minioClient.getPresignedObjectUrl(GetPresignedObjectUrlArgs.builder()
                    .method(Method.GET)
                    .bucket(properties.bucket())
                    .object(fileName)
                    .expiry(PRESIGNED_URL_EXPIRY_DAYS, TimeUnit.DAYS)
                    .build());
        } catch (Exception e) {
            throw new FileStorageException("Failed to get presigned URL from MinIO", e);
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

    private String generateFileName(String originalFilename) {
        String extension = "";
        if (originalFilename != null) {
            Matcher matcher = EXTENSION_PATTERN.matcher(originalFilename);
            if (matcher.find()) {
                extension = matcher.group();
            }
        }
        return UUID.randomUUID() + extension;
    }
}
