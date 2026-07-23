package com.em.em_backend.dto;

import lombok.Data;

@Data
public class DepartmentCreateDTO {

    private String departmentName;
    private String location;
    private String phoneNumber;
    private String email;
}
