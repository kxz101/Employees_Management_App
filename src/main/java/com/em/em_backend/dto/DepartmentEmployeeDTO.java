package com.em.em_backend.dto;

import lombok.Data;

@Data
public class DepartmentEmployeeDTO {
    private Long departmentId;

    private String departmentName;
    private String location;

    private String employeeFirstName;
    private String employeeLastName;
}
