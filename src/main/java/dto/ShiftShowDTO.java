package dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import model.StatusEnum;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ShiftShowDTO {

    private Long shiftId;
    private Long employeeId;

    private String employeeFirstName;
    private String employeeLastName;
    private LocalDate shiftDate;

    private LocalTime startTime;
    private LocalTime endTime;

    private BigDecimal shiftTime;

    private StatusEnum status;
}
