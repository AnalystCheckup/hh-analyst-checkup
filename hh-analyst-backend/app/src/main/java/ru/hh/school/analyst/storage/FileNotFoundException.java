package ru.hh.school.analyst.storage;

public class FileNotFoundException extends RuntimeException {

    public FileNotFoundException(String fileName) {
        super("Файл не найден: " + fileName);
    }
}
