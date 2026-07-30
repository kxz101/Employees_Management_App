package com.em.em_backend.dto;

import lombok.Data;
import com.em.em_backend.model.StatusEnum;

import java.time.LocalDate;

@Data
public class DashboardActivityShowDTO {

    private Long activityId;
    private String activityType;
    private String activity;
    private LocalDate activityDate;
    private StatusEnum status;

    private Long employeeId;
    private String employeeName;

}