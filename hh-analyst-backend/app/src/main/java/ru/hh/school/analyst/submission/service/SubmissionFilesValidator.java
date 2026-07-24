package ru.hh.school.analyst.submission.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.multipart.MultipartFile;
import ru.hh.school.analyst.storage.entity.FileEntityType;
import ru.hh.school.analyst.storage.service.FileTypeValidator;
import ru.hh.school.analyst.submission.exception.BusinessRuleSubmissionViolationException;

import java.util.List;
import java.util.stream.Stream;

@Component
public class SubmissionFilesValidator {

  public static final String APPLICATION_PDF = "application/pdf";

  private final Integer maxFilesForTaskWithCoding;
  private final Integer maxFilesForTaskWithoutCoding;
  private final FileTypeValidator fileTypeValidator;

  public SubmissionFilesValidator(
      @Value("${app.answer.max-count-files.with-coding:2}") Integer maxFilesWithCoding,
      @Value("${app.answer.max-count-files.without-coding:1}")Integer maxFilesWithoutCoding,
      FileTypeValidator fileTypeValidator
  ) {
    this.maxFilesForTaskWithCoding = maxFilesWithCoding;
    this.maxFilesForTaskWithoutCoding = maxFilesWithoutCoding;
    this.fileTypeValidator = fileTypeValidator;
  }

  public void validateCountAndTypeOfSubmissionFiles(List<MultipartFile> files, boolean withCoding) {
    if (files == null || files.isEmpty()) {
      throw new BusinessRuleSubmissionViolationException("No files in answer");
    }

    if (withCoding) {
      validateSubmissionFilesForTaskWithCoding(files);
    } else {
      validateSubmissionFilesForTaskWithoutCoding(files);
    }
  }

  private void validateSubmissionFilesForTaskWithCoding(List<MultipartFile> files) {
    long pdfFilesCount = validateAndCountPdfFiles(files, maxFilesForTaskWithCoding,
        "Too many files in answer for task with coding");

    if (pdfFilesCount > 1) {
      throw new BusinessRuleSubmissionViolationException("Too many PDF files in answer for task with coding");
    }

    if (files.size() == pdfFilesCount) {
      throw new BusinessRuleSubmissionViolationException("Answer should contain at least one Code file");
    }
  }

  private void validateSubmissionFilesForTaskWithoutCoding(List<MultipartFile> files) {
    long pdfFilesCount = validateAndCountPdfFiles(files, maxFilesForTaskWithoutCoding,
        "Too many files in answer for task without coding");


    if (pdfFilesCount != files.size()) {
      throw new BusinessRuleSubmissionViolationException("Only PDF files are supported for task without coding");
    }
  }

  private long validateAndCountPdfFiles(List<MultipartFile> files, int maxFiles, String tooManyFilesMessage) {
    if (files.size() > maxFiles) {
      throw new BusinessRuleSubmissionViolationException(tooManyFilesMessage);
    }
    return files.stream()
        .map(file -> fileTypeValidator.validate(file, FileEntityType.SUBMISSION))
        .filter(APPLICATION_PDF::equals)
        .count();
  }
}
