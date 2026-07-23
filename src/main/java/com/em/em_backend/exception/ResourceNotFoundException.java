package com.em.em_backend.exception;

public class ResourceNotFoundException extends RuntimeException {
    public ResourceNotFoundException(String message, Long id)
    {
        super(message + " with ID"+ id +" was not found!");
    }
}
