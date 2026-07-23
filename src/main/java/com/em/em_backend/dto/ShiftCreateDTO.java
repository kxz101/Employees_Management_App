package com.em.em_backend.dto;

import lombok.Data;

import java.time.LocalDate;
import java.time.LocalTime;

@Data
public class ShiftCreateDTO {

    private Long employeeId;

    private LocalDate shiftDate;

    private LocalTime startTime;
    private LocalTime endTime;


}
