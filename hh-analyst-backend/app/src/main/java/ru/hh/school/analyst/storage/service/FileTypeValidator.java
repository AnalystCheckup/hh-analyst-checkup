package ru.hh.school.analyst.storage.service;

import org.apache.tika.Tika;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.multipart.MultipartFile;
import ru.hh.school.analyst.storage.entity.FileEntityType;
import ru.hh.school.analyst.storage.exception.FileProcessingException;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

import java.io.IOException;
import java.io.InputStream;

@Component
public class FileTypeValidator {
    private static final Logger logger = LoggerFactory.getLogger(FileTypeValidator.class);
    private static final Tika TIKA = new Tika();
    private static final ObjectMapper OBJECT_MAPPER = new ObjectMapper();

    public void validate(MultipartFile file, FileEntityType entityType) {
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

    public void validateEmailsFile(MultipartFile file) {
        validate(file, null);
        if (!isCSV(file))
            throw new IllegalArgumentException("Only CSV files are allowed");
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
