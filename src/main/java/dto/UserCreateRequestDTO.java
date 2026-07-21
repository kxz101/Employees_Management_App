package dto;

import lombok.Data;
import model.RoleEnum;

import java.time.LocalDate;

@Data
public class UserCreateRequestDTO {


    private Long employeeId;

    private String username;
    private String password;

    private RoleEnum role;

}
