package com.em.em_backend.dto;

import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalTime;

@Data
public class ShiftScheduleDTO {

    private Long shiftId;

    private String firstName;
    private String lastName;

    private LocalDate shiftDate;

    private LocalTime startTime;
    private LocalTime endTime;

    private BigDecimal shiftTime;
    private Long statusId;

}
