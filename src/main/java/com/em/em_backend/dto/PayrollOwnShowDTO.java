package com.em.em_backend.dto;

import lombok.Data;

import java.math.BigDecimal;

@Data
public class PayrollOwnShowDTO {

    private Long employeeId;

    private String firstName;
    private String lastName;
    private String departmentName;

    private BigDecimal hourlyRate;
    private BigDecimal workedHours;
    private BigDecimal grossWage;
    private BigDecimal taxRate;
    private BigDecimal netWage;



}
