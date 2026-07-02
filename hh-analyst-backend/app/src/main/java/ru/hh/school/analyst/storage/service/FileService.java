package ru.hh.school.analyst.storage.service;

import org.apache.tika.Tika;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import ru.hh.school.analyst.candidate.entity.User;
import ru.hh.school.analyst.storage.dto.FileResponse;
import ru.hh.school.analyst.storage.entity.FileEntityType;
import ru.hh.school.analyst.storage.entity.File;
import ru.hh.school.analyst.storage.exception.FileProcessingException;
import ru.hh.school.analyst.storage.exception.FileRecordNotFoundException;
import ru.hh.school.analyst.storage.mapper.FileMapper;
import ru.hh.school.analyst.storage.repository.FileRepository;
import ru.hh.school.analyst.storage.util.FilenameSanitizer;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

import java.io.IOException;
import java.io.InputStream;
import java.util.List;
import java.util.UUID;

@Service
public class FileService {
    private static final Logger logger = LoggerFactory.getLogger(FileService.class);
    private static final Tika TIKA = new Tika();
    private final FileRepository fileRepository;
    private final FileStorageService fileStorageService;
    private static final ObjectMapper OBJECT_MAPPER = new ObjectMapper();
    private final FileMapper fileMapper;

    public FileService(FileRepository fileRepository, FileStorageService fileStorageService, FileMapper fileMapper) {
        this.fileRepository = fileRepository;
        this.fileStorageService = fileStorageService;
        this.fileMapper = fileMapper;
    }

    @Transactional
    public FileResponse uploadFile(FileEntityType entityType, Long entityId, MultipartFile file, User uploadedBy) {
        File savedFile = uploadFileEntity(entityType, entityId, file, uploadedBy);
        return fileMapper.toResponse(savedFile);
    }

    @Transactional
    public File uploadFileEntity(FileEntityType entityType, Long entityId, MultipartFile file, User uploadedBy) {
        validateFile(file, entityType);

        String sanitizedName = FilenameSanitizer.sanitize(file.getOriginalFilename());
        String shortId = UUID.randomUUID().toString().substring(0, 8);
        String fileName = "%s_%s".formatted(shortId, sanitizedName);
        String storageKey = entityType.buildStorageKey(entityId, fileName);
        fileStorageService.upload(storageKey, file);

        String originalName = file.getOriginalFilename() != null ? file.getOriginalFilename() : sanitizedName;
        String contentType = file.getContentType() != null ? file.getContentType() : FileStorageService.DEFAULT_CONTENT_TYPE;
        File newFile = new File(
            entityType,
            entityId,
            uploadedBy.getId(),
            storageKey,
            originalName,
            contentType,
            file.getSize()
        );
        return fileRepository.save(newFile);
    }

    @Transactional
    public void deleteFile(FileEntityType entityType, Long entityId, Long fileId) {
        File file = fileRepository.findByIdAndEntityTypeAndEntityId(fileId, entityType, entityId)
                .orElseThrow(() -> new FileRecordNotFoundException(fileId));
        fileStorageService.delete(file.getStorageKey());
        fileRepository.delete(file);
    }

    @Transactional(readOnly = true)
    public List<FileResponse> getFiles(FileEntityType entityType, Long entityId) {
        return fileRepository.findAllByEntityTypeAndEntityIdOrderByUploadedAtAsc(entityType, entityId).stream()
                .map(fileMapper::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<File> getFileEntities(FileEntityType entityType, Long entityId) {
        return fileRepository.findAllByEntityTypeAndEntityIdOrderByUploadedAtAsc(entityType, entityId);
    }

    public File getByIdOrThrow(Long id) {
        return fileRepository.findById(id)
            .orElseThrow(() -> new FileRecordNotFoundException(id));
    }

    private void validateFile(MultipartFile file, FileEntityType entityType) {
        if (file == null || file.isEmpty()) {
            throw new FileProcessingException("File is empty");
        }
        if (entityType == null) return;

        switch (entityType) {
            case FileEntityType.CV -> validateCVFile(file);
            case FileEntityType.SUBMISSION -> validateSubmissionFile(file);
            case FileEntityType.TASK -> validateTaskFile(file);
            default -> throw new IllegalArgumentException("Unsupported entity type: " + entityType);
        }
    }

    private void validateSubmissionFile(MultipartFile file) {
        if (isCSV(file) || isIpynb(file) || isXLSX(file) || isTextFile(file) || isPDF(file)) return;
        throw new IllegalArgumentException("Unsupported file type");
    }

    private void validateCVFile(MultipartFile file) {
        if (isPDF(file) || isDocx(file)) return;
        throw new IllegalArgumentException("Only PDF and DOCX files are allowed");
    }

    private void validateTaskFile(MultipartFile file) {
        if (isCSV(file) || isPDF(file)) return;
        throw new IllegalArgumentException("Only PDF and CSV files are allowed");
    }

    public void validateEmailsFile(MultipartFile file) {
        validateFile(file, null);
        if (!isCSV(file))
            throw new IllegalArgumentException("Only CSV files are allowed");
    }

    private boolean isPDF(MultipartFile file) {
        try (InputStream inputStream = file.getInputStream()) {
            String extension = getExtension(file);
            if (!extension.equals("pdf")) return false;

            String mimeType = TIKA.detect(inputStream);
            if (!mimeType.equals("application/pdf")) return false;

            return true;
        } catch (IOException e) {
            logger.atWarn().addKeyValue("file", file.getOriginalFilename()).log("Failed to parse .pdf file");
            return false;
        }
    }

    private boolean isCSV(MultipartFile file) {
        try (InputStream inputStream = file.getInputStream()) {
            String extension = getExtension(file);
            if (!extension.equals("csv")) return false;

            String mimeType = TIKA.detect(inputStream);
            if (!mimeType.equals("text/csv")
                && !mimeType.equals("text/plain")) return false;

            return true;
        } catch (IOException e) {
            logger.atWarn().addKeyValue("file", file.getOriginalFilename()).log("Failed to parse .csv file");
            return false;
        }
    }

    private boolean isXLSX(MultipartFile file) {
        try (InputStream inputStream = file.getInputStream()) {
            String extension = getExtension(file);
            if (!extension.equals("xlsx")) return false;

            String mimeType = TIKA.detect(inputStream);
            if (!mimeType.equals(
                "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet")) return false;

            return true;
        } catch (IOException e) {
            logger.atWarn().addKeyValue("file", file.getOriginalFilename()).log("Failed to parse .xlsx file");
            return false;
        }
    }

    private boolean isIpynb(MultipartFile file) {
        try (InputStream inputStream = file.getInputStream()) {
            if (!"ipynb".equals(getExtension(file))) {
                return false;
            }

            JsonNode root = OBJECT_MAPPER.readTree(inputStream);

            return root.isObject()
                && root.has("cells")
                && root.get("cells").isArray()
                && root.has("metadata")
                && root.get("metadata").isObject()
                && root.has("nbformat")
                && root.get("nbformat").isInt()
                && root.has("nbformat_minor")
                && root.get("nbformat_minor").isInt();

        } catch (IOException e) {
            logger.atWarn().addKeyValue("file", file.getOriginalFilename()).log("Failed to parse .ipynb file");
            return false;
        }
    }

    private boolean isTextFile(MultipartFile file) {
        try (InputStream inputStream = file.getInputStream()) {
            String extension = getExtension(file);
            if (!extension.equals("py") &&
                !extension.equals("sql") &&
                !extension.equals("md") &&
                !extension.equals("txt")) return false;

            String mimeType = TIKA.detect(inputStream);
            if (!mimeType.startsWith("text/")) return false;

            return true;
        } catch (IOException e) {
            logger.atWarn().addKeyValue("file", file.getOriginalFilename()).log("Failed to parse text file");
            return false;
        }
    }

    private boolean isDocx(MultipartFile file) {
        try (InputStream inputStream = file.getInputStream()) {
            String extension = getExtension(file);
            if (!extension.equals("docx")) return false;

            String mimeType = TIKA.detect(inputStream);
            if (!mimeType
                .equals("application/vnd.openxmlformats-officedocument.wordprocessingml.document")) return false;

            return true;
        } catch (IOException e) {
            logger.atWarn().addKeyValue("file", file.getOriginalFilename()).log("Failed to parse .docx file");
            return false;
        }
    }

    private String getExtension(MultipartFile file) {
        String fileName = file.getOriginalFilename();
        if (fileName == null || !fileName.contains(".")) {
            throw new IllegalArgumentException("Couldn't determine file extension");
        }

        return fileName.substring(fileName.lastIndexOf('.') + 1)
            .toLowerCase();
    }
}
