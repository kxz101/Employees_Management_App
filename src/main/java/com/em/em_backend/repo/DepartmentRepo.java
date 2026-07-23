package com.em.em_backend.repo;

import com.em.em_backend.model.Department;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface DepartmentRepo extends JpaRepository<Department, Long> {


    boolean existsByManager_EmployeeId(Long employeeId);

}
