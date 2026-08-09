package ru.hh.school.analyst.storage.service;

import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import org.apache.poi.ss.usermodel.Cell;
import org.apache.poi.ss.usermodel.DataFormatter;
import org.apache.poi.ss.usermodel.Row;
import org.apache.poi.ss.usermodel.Sheet;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import ru.hh.school.analyst.storage.entity.File;
import ru.hh.school.analyst.storage.exception.FileProcessingException;
import ru.hh.school.analyst.storage.exception.FileStorageException;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;

/**
 * Достаёт из файла ответа обычный текст, пригодный для передачи в LLM.
 * Ничего не знает о моделях, оценках и проверке заданий — только скачивание и парсинг.
 */
@Service
public class FileTextExtractor {

    private static final Logger logger = LoggerFactory.getLogger(FileTextExtractor.class);
    private static final ObjectMapper OBJECT_MAPPER = new ObjectMapper();

    private final FileStorageService fileStorageService;

    public FileTextExtractor(FileStorageService fileStorageService) {
        this.fileStorageService = fileStorageService;
    }

    /**
     * Скачивает файл из MinIO и превращает его в текст в зависимости от расширения.
     * Битый или пустой файл не бросает NPE — либо пустая строка, либо {@link FileProcessingException}.
     */
    public String extractText(File file) {
        byte[] content = downloadContent(file);
        if (content.length == 0) {
            return "";
        }

        String extension = getExtension(file.getOriginalName());
        return switch (extension) {
            case "pdf" -> extractFromPdf(content, file.getOriginalName());
            case "ipynb" -> extractFromIpynb(content, file.getOriginalName());
            case "xlsx" -> extractFromXlsx(content, file.getOriginalName());
            case "csv", "py", "sql", "md", "txt" -> extractPlainText(content);
            default -> throw new FileProcessingException("Unsupported file extension: " + extension);
        };
    }

    private byte[] downloadContent(File file) {
        try (InputStream inputStream = fileStorageService.download(file.getStorageKey())) {
            return inputStream.readAllBytes();
        } catch (IOException e) {
            throw new FileStorageException("Failed to read file content from MinIO: " + file.getOriginalName(), e);
        }
    }

    private String extractFromPdf(byte[] content, String originalName) {
        try (PDDocument document = Loader.loadPDF(content)) {
            int pageCount = document.getNumberOfPages();
            String text = new PDFTextStripper().getText(document);

            logger.atInfo()
                .addKeyValue("file", originalName)
                .addKeyValue("pages", pageCount)
                .addKeyValue("extractedChars", text.length())
                .log("Extracted text from PDF");

            return text;
        } catch (Exception e) {
            logger.atWarn()
                .addKeyValue("file", originalName)
                .setCause(e)
                .log("Failed to extract text from PDF, returning empty result");
            return "";
        }
    }

    private String extractFromXlsx(byte[] content, String originalName) {
        try (XSSFWorkbook workbook = new XSSFWorkbook(new ByteArrayInputStream(content))) {
            DataFormatter formatter = new DataFormatter();
            StringBuilder result = new StringBuilder();

            for (Sheet sheet : workbook) {
                result.append("# Sheet: ").append(sheet.getSheetName()).append(System.lineSeparator());
                for (Row row : sheet) {
                    StringBuilder rowText = new StringBuilder();
                    for (Cell cell : row) {
                        if (!rowText.isEmpty()) {
                            rowText.append('\t');
                        }
                        rowText.append(formatter.formatCellValue(cell));
                    }
                    result.append(rowText).append(System.lineSeparator());
                }
                result.append(System.lineSeparator());
            }

            return result.toString().strip();
        } catch (Exception e) {
            logger.atWarn()
                .addKeyValue("file", originalName)
                .setCause(e)
                .log("Failed to extract text from XLSX, returning empty result");
            return "";
        }
    }

    /**
     * Забирает только source ячеек и текстовые (не бинарные) outputs.
     * Картинки в outputs (image/png, image/jpeg и т.п.) намеренно игнорируются —
     * иначе один ноутбук с парой графиков даёт мегабайты base64-мусора в запросе к модели.
     */
    private String extractFromIpynb(byte[] content, String originalName) {
        JsonNode root;
        try {
            root = OBJECT_MAPPER.readTree(content);
        } catch (Exception e) {
            logger.atWarn()
                .addKeyValue("file", originalName)
                .setCause(e)
                .log("Failed to parse .ipynb file, returning empty result");
            return "";
        }

        JsonNode cells = root.path("cells");
        if (!cells.isArray()) {
            return "";
        }

        StringBuilder result = new StringBuilder();
        int index = 0;
        for (JsonNode cell : cells) {
            index++;
            String cellType = cell.path("cell_type").asString("code");
            String source = joinTextValue(cell.get("source")).strip();
            if (!source.isEmpty()) {
                result.append("# Cell %d [%s]".formatted(index, cellType)).append(System.lineSeparator());
                result.append(source).append(System.lineSeparator());
            }

            String outputText = extractTextOutputs(cell.get("outputs")).strip();
            if (!outputText.isEmpty()) {
                result.append("--- output ---").append(System.lineSeparator());
                result.append(outputText).append(System.lineSeparator());
            }
            result.append(System.lineSeparator());
        }

        return result.toString().strip();
    }

    private String extractTextOutputs(JsonNode outputsNode) {
        if (outputsNode == null || !outputsNode.isArray()) {
            return "";
        }

        StringBuilder result = new StringBuilder();
        for (JsonNode output : outputsNode) {
            // stream output: {"output_type": "stream", "text": "..." | [...]}
            JsonNode text = output.get("text");
            if (text != null) {
                result.append(joinTextValue(text)).append(System.lineSeparator());
                continue;
            }

            // execute_result / display_data: {"data": {"text/plain": "..." | [...], "image/png": "..."}}
            JsonNode plainText = output.path("data").get("text/plain");
            if (plainText != null) {
                result.append(joinTextValue(plainText)).append(System.lineSeparator());
            }
        }

        return result.toString();
    }

    private String joinTextValue(JsonNode node) {
        if (node == null) {
            return "";
        }
        if (node.isArray()) {
            StringBuilder result = new StringBuilder();
            for (JsonNode line : node) {
                result.append(line.asString(""));
            }
            return result.toString();
        }
        return node.asString("");
    }

    private String extractPlainText(byte[] content) {
        return new String(content, StandardCharsets.UTF_8);
    }

    private String getExtension(String originalName) {
        if (originalName == null || !originalName.contains(".")) {
            throw new FileProcessingException("Couldn't determine file extension: " + originalName);
        }
        return originalName.substring(originalName.lastIndexOf('.') + 1).toLowerCase();
    }
}
