package com.em.em_backend.repo;

import com.em.em_backend.model.Department;
import com.em.em_backend.model.Employee;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface EmployeeRepo extends JpaRepository<Employee, Long> {



    List<Employee> findByDepartment_DepartmentId(Long departmentId);
    List<Employee>
    findByDepartment_DepartmentIdAndFirstNameContainingIgnoreCaseAndLastNameContainingIgnoreCase(
            Long departmentId,
            String firstName,
            String lastName
    );

}
