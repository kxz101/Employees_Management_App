package dto;

import lombok.Data;

import java.time.LocalDate;

@Data
public class EmployeeCreateDTO {

    private String firstName;
    private String lastName;

    private LocalDate birthday;

    private String address;
    private String phoneNumber;

    private String iban;

    private LocalDate hireDate;


}
