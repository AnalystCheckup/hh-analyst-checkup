package ru.hh.school.analyst.candidate.service;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import ru.hh.school.analyst.candidate.entity.User;
import ru.hh.school.analyst.candidate.exception.CvValidationException;
import ru.hh.school.analyst.storage.dto.FileResponse;
import ru.hh.school.analyst.storage.entity.FileEntityType;
import ru.hh.school.analyst.storage.service.FileService;

import java.util.List;
import java.util.Set;

@Service
public class CvService {

  private static final int MAX_FILES = 5;
  private static final long MAX_SIZE_BYTES = 5L * 1024 * 1024;
  private static final Set<String> ALLOWED_CONTENT_TYPES = Set.of(
      "application/pdf",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
  );

  private final FileService fileService;

  public CvService(FileService fileService) {
    this.fileService = fileService;
  }

  @Transactional
  public FileResponse upload(User user, MultipartFile file) {
    String contentType = file.getContentType() != null ? file.getContentType() : "";
    if (!ALLOWED_CONTENT_TYPES.contains(contentType)) {
      throw new CvValidationException("Only PDF and DOCX files are allowed");
    }

    if (file.getSize() > MAX_SIZE_BYTES) {
      throw new CvValidationException("File size must not exceed 5 MB");
    }

    List<FileResponse> existing = fileService.getFiles(FileEntityType.CV, user.getId());
    if (existing.size() >= MAX_FILES) {
      throw new CvValidationException("CV file limit reached: maximum %d files allowed".formatted(MAX_FILES));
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
