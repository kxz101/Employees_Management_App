package com.em.em_backend.repo;

import com.em.em_backend.model.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface UserRepo extends JpaRepository<User, Long> {


    Optional<User> findByEmployee_EmployeeId(Long EmployeeId);
    Optional<User> findByUsername(String username);

    boolean existsByUsername(String username);
    boolean existsByEmployeeEmployeeId(Long employeeId);

}
