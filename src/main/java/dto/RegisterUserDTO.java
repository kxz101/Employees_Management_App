package dto;

import lombok.Data;
import model.RoleEnum;

import java.time.LocalDate;

@Data
public class RegisterUserDTO {
    private String employeeId;
    private String username;
    private String passwordHash;

    private LocalDate creationDate;

    private boolean enabled;

    private RoleEnum role;
}
