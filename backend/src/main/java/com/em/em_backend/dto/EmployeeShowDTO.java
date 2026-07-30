package com.em.em_backend.dto;

import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;

@Data
public class EmployeeShowDTO {

    private Long employeeId;

    private String firstName;
    private String lastName;
    private LocalDate birthday;
    private String address;
    private String phoneNumber;
    private String iban;
    private BigDecimal hourlyRate;
    private LocalDate hireDate;

    private Long departmentId;
    private String departmentName;
}