package com.em.em_backend.dto;

import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;

@Data
public class EmployeeCreateDTO {

    private String firstName;
    private String lastName;

    private LocalDate birthday;

    private String address;
    private String phoneNumber;

    private String iban;
    private Long departmentId;

    private BigDecimal hourlyRate;

    private LocalDate hireDate;


}
