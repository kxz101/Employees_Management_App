package com.em.em_backend.dto;

import lombok.Data;

import java.time.LocalDate;

@Data
public class VacationRequestDTO {

    private Long employeeId;

    private LocalDate requestDate;
    private LocalDate startDate;
    private LocalDate endDate;

}
