package com.em.em_backend.dto;

import lombok.Data;

@Data
public class DepartmentShowDTO {

    private Long departmentId;
    private String departmentName;
    private String location;
    private String phoneNumber;
    private String email;

    private Long managerEmployeeId;
    private String managerName;
}