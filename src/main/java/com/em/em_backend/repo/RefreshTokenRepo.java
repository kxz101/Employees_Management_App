package com.em.em_backend.repo;

import com.em.em_backend.model.RefreshToken;
import com.em.em_backend.model.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface RefreshTokenRepo extends JpaRepository<RefreshToken, Long> {

    Optional<RefreshToken> findByTokenHash(String tokenHash);
    Optional<User> findByUser(User user);

}
