package ru.hh.school.analyst.storage.service;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import ru.hh.school.analyst.candidate.entity.User;
import ru.hh.school.analyst.storage.FileStorageService;
import ru.hh.school.analyst.storage.TaskFileNotFoundException;
import ru.hh.school.analyst.storage.dto.FileUrlResponse;
import ru.hh.school.analyst.storage.dto.TaskFileResponse;
import ru.hh.school.analyst.storage.entity.EntityType;
import ru.hh.school.analyst.storage.entity.TaskFile;
import ru.hh.school.analyst.storage.repository.TaskFileRepository;

import java.util.List;

@Service
public class TaskFileService {

    private final TaskFileRepository taskFileRepository;
    private final FileStorageService fileStorageService;

    public TaskFileService(TaskFileRepository taskFileRepository, FileStorageService fileStorageService) {
        this.taskFileRepository = taskFileRepository;
        this.fileStorageService = fileStorageService;
    }

    @Transactional
    public TaskFileResponse uploadConditionFile(Long taskId, MultipartFile file, User uploadedBy) {
        // TODO: проверить, что задание в статусе DRAFT, когда появится сущность Task (SHKO-24)
        String storageKey = fileStorageService.upload(file);
        TaskFile taskFile = new TaskFile(
                EntityType.CONDITION,
                taskId,
                uploadedBy.getId(),
                storageKey,
                file.getOriginalFilename(),
                file.getContentType(),
                file.getSize()
        );
        TaskFile savedFile = taskFileRepository.save(taskFile);
        return TaskFileResponse.from(savedFile);
    }

    @Transactional
    public void deleteConditionFile(Long taskId, Long fileId) {
        // TODO: проверить, что задание в статусе DRAFT, когда появится сущность Task (SHKO-24)
        TaskFile taskFile = taskFileRepository.findByIdAndEntityTypeAndEntityId(fileId, EntityType.CONDITION, taskId)
                .orElseThrow(() -> new TaskFileNotFoundException(fileId));
        fileStorageService.delete(taskFile.getStorageKey());
        taskFileRepository.delete(taskFile);
    }

    @Transactional(readOnly = true)
    public List<TaskFileResponse> getConditionFiles(Long taskId) {
        // TODO: после публикации задания убедиться, что доступ есть только к опубликованным заданиям (SHKO-24)
        return taskFileRepository.findAllByEntityTypeAndEntityIdOrderByUploadedAtAsc(EntityType.CONDITION, taskId).stream()
                .map(TaskFileResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public FileUrlResponse getFileUrl(Long fileId) {
        TaskFile taskFile = taskFileRepository.findById(fileId)
                .orElseThrow(() -> new TaskFileNotFoundException(fileId));
        return new FileUrlResponse(fileStorageService.getPresignedUrl(taskFile.getStorageKey()));
    }
}
