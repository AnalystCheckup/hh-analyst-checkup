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

    /**
     * Возвращает MIME-тип, определённый Tika по содержимому файла — доверять
     * MultipartFile.getContentType() (заголовок из запроса клиента) нельзя.
     */
    public String validate(MultipartFile file, FileEntityType entityType) {
        if (file == null || file.isEmpty()) {
            throw new FileProcessingException("File is empty");
        }
        if (entityType == null) return null;

        return switch (entityType) {
            case FileEntityType.CV -> validateCVFile(file);
            case FileEntityType.SUBMISSION -> validateSubmissionFile(file);
            case FileEntityType.TASK -> validateTaskFile(file);
        };
    }

    public String validateEmailsFile(MultipartFile file) {
        validate(file, null);
        String mimeType = detectCSV(file);
        if (mimeType == null) {
            throw new IllegalArgumentException("Only CSV files are allowed");
        }
        return mimeType;
    }

    private String validateSubmissionFile(MultipartFile file) {
        String mimeType = firstNonNull(detectCSV(file), detectIpynb(file), detectXLSX(file), detectTextFile(file), detectPDF(file));
        if (mimeType == null) {
            throw new IllegalArgumentException("Unsupported file type");
        }
        return mimeType;
    }

    private String validateCVFile(MultipartFile file) {
        String mimeType = firstNonNull(detectPDF(file), detectDocx(file));
        if (mimeType == null) {
            throw new IllegalArgumentException("Only PDF and DOCX files are allowed");
        }
        return mimeType;
    }

    private String validateTaskFile(MultipartFile file) {
        String mimeType = firstNonNull(detectCSV(file), detectPDF(file));
        if (mimeType == null) {
            throw new IllegalArgumentException("Only PDF and CSV files are allowed");
        }
        return mimeType;
    }

    @SafeVarargs
    private String firstNonNull(String... candidates) {
        for (String candidate : candidates) {
            if (candidate != null) return candidate;
        }
        return null;
    }

    private String detectPDF(MultipartFile file) {
        try (InputStream inputStream = file.getInputStream()) {
            if (!"pdf".equals(getExtension(file))) return null;

            String mimeType = TIKA.detect(inputStream);
            return "application/pdf".equals(mimeType) ? mimeType : null;
        } catch (IOException e) {
            logger.atWarn().addKeyValue("file", file.getOriginalFilename()).log("Failed to parse .pdf file");
            return null;
        }
    }

    private String detectCSV(MultipartFile file) {
        try (InputStream inputStream = file.getInputStream()) {
            if (!"csv".equals(getExtension(file))) return null;

            String mimeType = TIKA.detect(inputStream);
            return ("text/csv".equals(mimeType) || "text/plain".equals(mimeType)) ? mimeType : null;
        } catch (IOException e) {
            logger.atWarn().addKeyValue("file", file.getOriginalFilename()).log("Failed to parse .csv file");
            return null;
        }
    }

    private String detectXLSX(MultipartFile file) {
        try (InputStream inputStream = file.getInputStream()) {
            if (!"xlsx".equals(getExtension(file))) return null;

            String mimeType = TIKA.detect(inputStream, file.getOriginalFilename());
            return "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet".equals(mimeType) ? mimeType : null;
        } catch (IOException e) {
            logger.atWarn().addKeyValue("file", file.getOriginalFilename()).log("Failed to parse .xlsx file");
            return null;
        }
    }

    private String detectIpynb(MultipartFile file) {
        try (InputStream inputStream = file.getInputStream()) {
            if (!"ipynb".equals(getExtension(file))) {
                return null;
            }

            JsonNode root = OBJECT_MAPPER.readTree(inputStream);

            boolean valid = root.isObject()
                && root.has("cells")
                && root.get("cells").isArray()
                && root.has("metadata")
                && root.get("metadata").isObject()
                && root.has("nbformat")
                && root.get("nbformat").isInt()
                && root.has("nbformat_minor")
                && root.get("nbformat_minor").isInt();

            return valid ? "application/x-ipynb+json" : null;
        } catch (IOException e) {
            logger.atWarn().addKeyValue("file", file.getOriginalFilename()).log("Failed to parse .ipynb file");
            return null;
        }
    }

    private String detectTextFile(MultipartFile file) {
        try (InputStream inputStream = file.getInputStream()) {
            String extension = getExtension(file);
            if (!extension.equals("py") &&
                !extension.equals("sql") &&
                !extension.equals("md") &&
                !extension.equals("txt")) return null;

            String mimeType = TIKA.detect(inputStream);
            return mimeType.startsWith("text/") ? mimeType : null;
        } catch (IOException e) {
            logger.atWarn().addKeyValue("file", file.getOriginalFilename()).log("Failed to parse text file");
            return null;
        }
    }

    private String detectDocx(MultipartFile file) {
        try (InputStream inputStream = file.getInputStream()) {
            if (!"docx".equals(getExtension(file))) return null;

            String mimeType = TIKA.detect(inputStream, file.getOriginalFilename());
            return "application/vnd.openxmlformats-officedocument.wordprocessingml.document".equals(mimeType) ? mimeType : null;
        } catch (IOException e) {
            logger.atWarn().addKeyValue("file", file.getOriginalFilename()).log("Failed to parse .docx file");
            return null;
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
