package ru.hh.school.analyst.storage.mapper;

import org.springframework.stereotype.Component;
import ru.hh.school.analyst.storage.dto.FileResponse;
import ru.hh.school.analyst.storage.dto.FileShortResponse;
import ru.hh.school.analyst.storage.entity.File;
import ru.hh.school.analyst.storage.service.FileStorageService;

@Component
public class FileMapper {

    private final FileStorageService fileStorageService;

    public FileMapper(FileStorageService fileStorageService) {
        this.fileStorageService = fileStorageService;
    }

    public FileResponse toResponse(File file) {
        String url = fileStorageService.getPresignedUrl(file.getStorageKey(), file.getOriginalName());
        return new FileResponse(
                file.getId(),
                file.getOriginalName(),
                file.getContentType(),
                file.getSizeBytes(),
                file.getUploadedAt(),
                url
        );
    }

    public FileShortResponse toShortResponse(File file) {
        String url = fileStorageService.getPresignedUrl(file.getStorageKey(), file.getOriginalName());
        return new FileShortResponse(
                file.getId(),
                file.getOriginalName(),
                file.getUploadedAt(),
                url
        );
    }
}
