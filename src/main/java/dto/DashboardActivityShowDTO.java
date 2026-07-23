package dto;

import lombok.Data;
import model.StatusEnum;

import java.time.LocalDate;

@Data
public class DashboardActivityShowDTO {

    private Long activityId;
    private String activityType;
    private String activity;
    private LocalDate activityDate;
    private StatusEnum status;

}