package ru.hh.school.analyst.storage.service;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;
import org.springframework.web.multipart.MultipartFile;
import ru.hh.school.analyst.candidate.entity.User;
import ru.hh.school.analyst.storage.entity.FileEntityType;
import ru.hh.school.analyst.storage.entity.File;
import ru.hh.school.analyst.storage.exception.FileRecordNotFoundException;
import ru.hh.school.analyst.storage.repository.FileRepository;
import ru.hh.school.analyst.storage.util.FilenameSanitizer;

import java.util.Collection;
import java.util.List;
import java.util.UUID;

@Service
public class FileService {
    private final FileRepository fileRepository;
    private final FileStorageService fileStorageService;
    private final FileTypeValidator fileTypeValidator;

    public FileService(FileRepository fileRepository, FileStorageService fileStorageService, FileTypeValidator fileTypeValidator) {
        this.fileRepository = fileRepository;
        this.fileStorageService = fileStorageService;
        this.fileTypeValidator = fileTypeValidator;
    }

    @Transactional
    public File uploadTaskFile(Long taskId, MultipartFile file, User admin) {
        return uploadFile(FileEntityType.TASK, taskId, file, admin, null);
    }

    @Transactional
    public File uploadCvFile(Long candidateId, MultipartFile file, User uploadedBy) {
        return uploadFile(FileEntityType.CV, candidateId, file, uploadedBy, null);
    }

    @Transactional
    public File uploadSubmissionFile(Long answerId, Long taskId, MultipartFile file, User uploadedBy) {
        return uploadFile(FileEntityType.SUBMISSION, answerId, file, uploadedBy, taskId);
    }

    private File uploadFile(FileEntityType entityType, Long entityId, MultipartFile file, User uploadedBy, Long taskId) {
        String contentType = fileTypeValidator.validate(file, entityType);

        String sanitizedName = FilenameSanitizer.sanitize(file.getOriginalFilename());
        String shortId = UUID.randomUUID().toString().substring(0, 8);
        String fileName = "%s_%s".formatted(shortId, sanitizedName);
        String storageKey = buildStorageKey(entityType, entityId, uploadedBy, taskId, fileName);
        fileStorageService.upload(storageKey, file);

        String originalName = file.getOriginalFilename() != null ? file.getOriginalFilename() : sanitizedName;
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

    @Transactional
    public void deleteFiles(FileEntityType entityType, Long entityId) {
        getFiles(entityType, entityId).forEach(file -> {
            fileStorageService.delete(file.getStorageKey());
            fileRepository.delete(file);
        });
    }

    @Transactional
    public List<File> deleteFileRecords(FileEntityType entityType, Long entityId) {
        List<File> files = getFiles(entityType, entityId);

        fileRepository.deleteAll(files);

        return files;
    }

    public void deleteObjects(Collection<File> files) {
        files.forEach(file -> fileStorageService.delete(file.getStorageKey()));
    }

    public void deleteObjectsAfterCommit(List<File> files) {
        TransactionSynchronizationManager.registerSynchronization(
            new TransactionSynchronization() {
                @Override
                public void afterCommit() {
                    deleteObjects(files);
                }
            }
        );
    }

    @Transactional(readOnly = true)
    public List<File> getFiles(FileEntityType entityType, Long entityId) {
        return fileRepository.findAllByEntityTypeAndEntityIdOrderByUploadedAtAsc(entityType, entityId);
    }

    private String buildStorageKey(FileEntityType entityType, Long entityId, User uploadedBy, Long taskId, String fileName) {
        return switch (entityType) {
            case TASK -> "tasks/%d/%s".formatted(entityId, fileName);
            case CV -> "candidates/%s/cv/%s".formatted(candidateFolder(uploadedBy), fileName);
            case SUBMISSION -> "candidates/%s/submissions/%d/%s".formatted(candidateFolder(uploadedBy), taskId, fileName);
        };
    }

    private String candidateFolder(User user) {
        return "%d_%s_%s".formatted(
            user.getId(),
            FilenameSanitizer.sanitize(user.getLastName()),
            FilenameSanitizer.sanitize(user.getFirstName())
        );
    }
}
