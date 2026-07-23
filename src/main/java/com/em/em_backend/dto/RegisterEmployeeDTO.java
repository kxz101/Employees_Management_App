package com.em.em_backend.dto;


import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;

@Data
public class RegisterEmployeeDTO {
    private String firstName;
    private String lastName;
    private String address;
    private String phoneNumber;
    private String IBAN;

    private LocalDate hireDate;
    private LocalDate birthday;

    private BigDecimal hourlyRate;

    private Long departmentId;
}
