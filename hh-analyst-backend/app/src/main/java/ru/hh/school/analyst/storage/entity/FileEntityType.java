package ru.hh.school.analyst.storage.entity;

public enum FileEntityType {
    TASK,
    SUBMISSION;

    public String getStoragePrefix() {
        return switch (this) {
            case TASK -> "tasks";
            case SUBMISSION -> "submissions";
        };
    }

    public String buildStorageKey(Long entityId, String fileName) {
        return "%s/%d/%s".formatted(getStoragePrefix(), entityId, fileName);
    }
}
