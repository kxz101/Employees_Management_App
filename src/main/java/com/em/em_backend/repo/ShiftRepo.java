package com.em.em_backend.repo;

import com.em.em_backend.model.Shift;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

public interface ShiftRepo extends JpaRepository<Shift, Long> {


    List<Shift> findByEmployee_EmployeeId(Long employeeId);
    List<Shift> findByEmployee_Department_DepartmentId(Long departmentId);
}
