package ru.hh.school.analyst.storage.service;

import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.pdmodel.PDPage;
import org.apache.pdfbox.pdmodel.PDPageContentStream;
import org.apache.pdfbox.pdmodel.font.Standard14Fonts;
import org.apache.pdfbox.pdmodel.font.PDType1Font;
import org.apache.poi.ss.usermodel.Row;
import org.apache.poi.ss.usermodel.Sheet;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import ru.hh.school.analyst.storage.entity.File;
import ru.hh.school.analyst.storage.entity.FileEntityType;
import ru.hh.school.analyst.storage.exception.FileProcessingException;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class FileTextExtractorTest {

    @Mock
    private FileStorageService fileStorageService;

    @InjectMocks
    private FileTextExtractor extractor;

    @Test
    void extractsPlainTextFiles() {
        File file = file("answer.py", "print('hello')".getBytes(StandardCharsets.UTF_8));

        assertThat(extractor.extractText(file)).isEqualTo("print('hello')");
    }

    @Test
    void extractsCsvAsPlainText() {
        File file = file("data.csv", "a,b\n1,2".getBytes(StandardCharsets.UTF_8));

        assertThat(extractor.extractText(file)).isEqualTo("a,b\n1,2");
    }

    @Test
    void doesNotFailOnInvalidUtf8() {
        byte[] invalidUtf8 = {(byte) 0xC0, (byte) 0xAF, 'x'};
        File file = file("answer.sql", invalidUtf8);

        assertThat(extractor.extractText(file)).isNotNull();
    }

    @Test
    void returnsEmptyStringForEmptyFile() {
        File file = file("answer.txt", new byte[0]);

        assertThat(extractor.extractText(file)).isEmpty();
    }

    @Test
    void extractsIpynbSourceAndTextOutputButDropsImages() {
        String notebook = """
            {
              "cells": [
                {"cell_type": "markdown", "metadata": {}, "source": ["# Title\\n", "Some description"]},
                {"cell_type": "code", "metadata": {}, "source": ["print(1+1)"], "outputs": [
                  {"output_type": "stream", "text": ["2\\n"]},
                  {"output_type": "display_data", "data": {
                    "text/plain": ["<Figure>"],
                    "image/png": "iVBORw0KGgoAAAANSUhEUgAAAAUA=="
                  }}
                ]}
              ],
              "metadata": {},
              "nbformat": 4,
              "nbformat_minor": 5
            }
            """;
        File file = file("notebook.ipynb", notebook.getBytes(StandardCharsets.UTF_8));

        String text = extractor.extractText(file);

        assertThat(text).contains("Title", "Some description", "print(1+1)", "2", "<Figure>");
        assertThat(text).doesNotContain("iVBORw0KGgoAAAANSUhEUgAAAAUA==");
    }

    @Test
    void returnsEmptyStringForBrokenIpynb() {
        File file = file("notebook.ipynb", "not a json".getBytes(StandardCharsets.UTF_8));

        assertThat(extractor.extractText(file)).isEmpty();
    }

    @Test
    void extractsXlsxAsTextTable() throws IOException {
        byte[] xlsx;
        try (XSSFWorkbook workbook = new XSSFWorkbook(); ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            Sheet sheet = workbook.createSheet("Sheet1");
            Row row = sheet.createRow(0);
            row.createCell(0).setCellValue("name");
            row.createCell(1).setCellValue("score");
            Row row2 = sheet.createRow(1);
            row2.createCell(0).setCellValue("Alice");
            row2.createCell(1).setCellValue(42);
            workbook.write(out);
            xlsx = out.toByteArray();
        }
        File file = file("answer.xlsx", xlsx);

        String text = extractor.extractText(file);

        assertThat(text).contains("Sheet1", "name", "score", "Alice", "42");
    }

    @Test
    void returnsEmptyStringForBrokenXlsx() {
        File file = file("answer.xlsx", "not an xlsx".getBytes(StandardCharsets.UTF_8));

        assertThat(extractor.extractText(file)).isEmpty();
    }

    @Test
    void extractsPdfTextAndLogsPageCount() throws IOException {
        byte[] pdf;
        try (PDDocument document = new PDDocument(); ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            PDPage page = new PDPage();
            document.addPage(page);
            try (PDPageContentStream contentStream = new PDPageContentStream(document, page)) {
                contentStream.beginText();
                contentStream.setFont(new PDType1Font(Standard14Fonts.FontName.HELVETICA), 12);
                contentStream.newLineAtOffset(50, 700);
                contentStream.showText("Hello candidate answer");
                contentStream.endText();
            }
            document.save(out);
            pdf = out.toByteArray();
        }
        File file = file("answer.pdf", pdf);

        String text = extractor.extractText(file);

        assertThat(text).contains("Hello candidate answer");
    }

    @Test
    void returnsEmptyStringForBrokenPdf() {
        File file = file("answer.pdf", "not a pdf".getBytes(StandardCharsets.UTF_8));

        assertThat(extractor.extractText(file)).isEmpty();
    }

    @Test
    void throwsForUnsupportedExtension() {
        File file = file("answer.exe", new byte[]{1, 2, 3});

        assertThatThrownBy(() -> extractor.extractText(file))
            .isInstanceOf(FileProcessingException.class);
    }

    private File file(String originalName, byte[] content) {
        when(fileStorageService.download("key")).thenReturn(new ByteArrayInputStream(content));
        return new File(FileEntityType.SUBMISSION, 1L, 1L, "key", originalName, "application/octet-stream", content.length);
    }
}
