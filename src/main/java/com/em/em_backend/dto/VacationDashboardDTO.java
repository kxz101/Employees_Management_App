package com.em.em_backend.dto;

import lombok.Data;
import com.em.em_backend.model.StatusEnum;

import java.time.LocalDate;

@Data
public class VacationDashboardDTO {

    private Long vacationId;

    private Long employeeId;
    private String employeeFirstName;
    private String employeeLastName;

    private LocalDate startDate;
    private LocalDate endDate;

    private StatusEnum status;
}
