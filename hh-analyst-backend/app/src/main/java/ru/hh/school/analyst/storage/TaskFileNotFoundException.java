package ru.hh.school.analyst.storage;

public class TaskFileNotFoundException extends RuntimeException {

    public TaskFileNotFoundException(Long fileId) {
        super("Файл с id " + fileId + " не найден");
    }
}
