package ru.hh.school.analyst.storage.exception;

public class FileRecordNotFoundException extends RuntimeException {

    public FileRecordNotFoundException(Long fileId) {
        super("File with id " + fileId + " not found");
    }
}
