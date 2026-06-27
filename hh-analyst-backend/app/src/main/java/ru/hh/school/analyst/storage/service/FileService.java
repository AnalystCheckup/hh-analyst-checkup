package ru.hh.school.analyst.storage.service;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import ru.hh.school.analyst.candidate.entity.User;
import ru.hh.school.analyst.candidate.exception.UserNotFoundException;
import ru.hh.school.analyst.storage.dto.FileResponse;
import ru.hh.school.analyst.storage.entity.FileEntityType;
import ru.hh.school.analyst.storage.entity.File;
import ru.hh.school.analyst.storage.exception.FileProcessingException;
import ru.hh.school.analyst.storage.exception.FileRecordNotFoundException;
import ru.hh.school.analyst.storage.repository.FileRepository;
import ru.hh.school.analyst.storage.util.FilenameSanitizer;

import java.util.List;
import java.util.UUID;

@Service
public class FileService {

    private final FileRepository fileRepository;
    private final FileStorageService fileStorageService;

    public FileService(FileRepository fileRepository, FileStorageService fileStorageService) {
        this.fileRepository = fileRepository;
        this.fileStorageService = fileStorageService;
    }

    @Transactional
    public FileResponse uploadFile(FileEntityType entityType, Long entityId, MultipartFile file, User uploadedBy) {
        File savedFile = uploadFileEntity(entityType, entityId, file, uploadedBy);
        return FileResponse.from(savedFile, fileStorageService.getPresignedUrl(savedFile.getStorageKey()));
    }

    @Transactional
    public File uploadFileEntity(FileEntityType entityType, Long entityId, MultipartFile file, User uploadedBy) {
        // TODO: валидация типа файла (whitelist PDF/JPEG/PNG/XLSX)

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
                .map(file -> FileResponse.from(file, fileStorageService.getPresignedUrl(file.getStorageKey())))
                .toList();
    }

    public File getByIdOrThrow(Long id) {
        return fileRepository.findById(id)
            .orElseThrow(() -> new FileRecordNotFoundException(id));
    }

    public void validateFile(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new FileProcessingException("File is empty");
        }
    }
}
