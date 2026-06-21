package ru.hh.school.analyst.candidate.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import ru.hh.school.analyst.candidate.entity.User;
import ru.hh.school.analyst.candidate.exception.CvRequestValidationException;
import ru.hh.school.analyst.candidate.exception.CvValidationException;
import ru.hh.school.analyst.storage.dto.FileResponse;
import ru.hh.school.analyst.storage.entity.FileEntityType;
import ru.hh.school.analyst.storage.service.FileService;

import java.util.List;
import java.util.Set;

@Service
public class CvService {

  private final FileService fileService;
  private final int maxFiles;
  private final long maxSizeBytes;
  private final Set<String> allowedContentTypes;

  public CvService(
      FileService fileService,
      @Value("${app.cv.max-files:5}") int maxFiles,
      @Value("${app.cv.max-size-mb:5}") int maxSizeMb,
      @Value("${app.cv.allowed-content-types:application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document}") Set<String> allowedContentTypes) {
    this.fileService = fileService;
    this.maxFiles = maxFiles;
    this.maxSizeBytes = maxSizeMb * 1024L * 1024;
    this.allowedContentTypes = allowedContentTypes;
  }

  @Transactional
  public FileResponse upload(User user, MultipartFile file) {
    if (file.isEmpty()) {
      throw new CvRequestValidationException("Uploaded file is empty");
    }

    String contentType = file.getContentType() != null ? file.getContentType() : "";
    if (!allowedContentTypes.contains(contentType)) {
      throw new CvRequestValidationException("Only PDF and DOCX files are allowed");
    }

    if (file.getSize() > maxSizeBytes) {
      throw new CvRequestValidationException("File size must not exceed %d MB".formatted(maxSizeBytes / (1024 * 1024)));
    }

    List<FileResponse> existing = fileService.getFiles(FileEntityType.CV, user.getId());
    if (existing.size() >= maxFiles) {
      throw new CvValidationException("CV file limit reached: maximum %d files allowed".formatted(maxFiles));
    }

    return fileService.uploadFile(FileEntityType.CV, user.getId(), file, user);
  }

  @Transactional
  public void delete(User user, Long fileId) {
    fileService.deleteFile(FileEntityType.CV, user.getId(), fileId);
  }

  @Transactional(readOnly = true)
  public List<FileResponse> getAll(User user) {
    return fileService.getFiles(FileEntityType.CV, user.getId());
  }
}
