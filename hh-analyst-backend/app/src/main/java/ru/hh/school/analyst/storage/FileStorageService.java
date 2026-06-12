package ru.hh.school.analyst.storage;

import io.minio.BucketExistsArgs;
import io.minio.GetObjectArgs;
import io.minio.MakeBucketArgs;
import io.minio.MinioClient;
import io.minio.PutObjectArgs;
import io.minio.RemoveObjectArgs;
import io.minio.StatObjectArgs;
import io.minio.StatObjectResponse;
import io.minio.errors.ErrorResponseException;
import jakarta.annotation.PostConstruct;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.util.UUID;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Service
public class FileStorageService {

    private static final String DEFAULT_CONTENT_TYPE = "application/octet-stream";
    private static final Pattern EXTENSION_PATTERN = Pattern.compile("\\.[a-zA-Z0-9]{1,10}$");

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
            throw new FileStorageException("Не удалось проверить/создать bucket в MinIO", e);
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
            throw new FileStorageException("Не удалось загрузить файл в MinIO", e);
        }
        return fileName;
    }

    public StoredFile download(String fileName) {
        try {
            StatObjectResponse stat = minioClient.statObject(StatObjectArgs.builder()
                    .bucket(properties.bucket())
                    .object(fileName)
                    .build());
            var content = minioClient.getObject(GetObjectArgs.builder()
                    .bucket(properties.bucket())
                    .object(fileName)
                    .build());
            return new StoredFile(content, stat.contentType(), stat.size());
        } catch (ErrorResponseException e) {
            if ("NoSuchKey".equals(e.errorResponse().code())) {
                throw new FileNotFoundException(fileName);
            }
            throw new FileStorageException("Не удалось получить файл из MinIO", e);
        } catch (Exception e) {
            throw new FileStorageException("Не удалось получить файл из MinIO", e);
        }
    }

    public void delete(String fileName) {
        try {
            minioClient.removeObject(RemoveObjectArgs.builder()
                    .bucket(properties.bucket())
                    .object(fileName)
                    .build());
        } catch (Exception e) {
            throw new FileStorageException("Не удалось удалить файл из MinIO", e);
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
