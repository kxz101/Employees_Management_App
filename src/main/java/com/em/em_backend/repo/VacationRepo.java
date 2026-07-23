package com.em.em_backend.repo;

import com.em.em_backend.model.StatusEnum;
import com.em.em_backend.model.Vacation;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;

public interface VacationRepo extends JpaRepository<Vacation, Long> {

    List<Vacation> findByEmployee_EmployeeId(Long employeeId);
    List<Vacation> findByEmployee_DepartmentId(Long departmentId);

}
