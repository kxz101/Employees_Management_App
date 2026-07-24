package com.em.em_backend.exception;

public class DatabaseRecordLimitException extends RuntimeException {
    public DatabaseRecordLimitException(String message) {
        super(message);
    }
}
