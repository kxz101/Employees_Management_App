package com.em.em_backend.service;

import com.em.em_backend.dto.LoginResult;
import com.em.em_backend.dto.UserLoginDTO;
import com.em.em_backend.model.User;
import com.em.em_backend.record.RefreshTokenRotationResult;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import com.em.em_backend.repo.UserRepo;

import java.util.UUID;

@Service
public class AuthService {

    private final UserRepo userRepo;
    private final PasswordEncoder passwordEncoder;
    private final JWTService jwtService;
    private final RefreshTokenService refreshTokenService;


    public AuthService(UserRepo userRepo, PasswordEncoder passwordEncoder,
                       JWTService jwtService, RefreshTokenService refreshTokenService) {
        this.userRepo = userRepo;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.refreshTokenService = refreshTokenService;
    }


    public boolean userExist(String username) {
        return userRepo.existsByUsername(username);
    }


    public LoginResult login(UserLoginDTO dto){

        User user = userRepo.findByUsername(dto.getUsername())
                .orElseThrow(() -> new RuntimeException("Invalid username or password"));



        boolean passwordMatches = passwordEncoder.matches(dto.getPassword(), user.getPasswordHash());

        if(!passwordMatches){
            throw new RuntimeException("Invalid username or password");
        }

        UUID sessionId = UUID.randomUUID();

        String rawRefreshToken = refreshTokenService.generateRefreshToken(user,sessionId);
        String accessToken = jwtService.generateAccessToken(user, sessionId);


        return new LoginResult(accessToken, rawRefreshToken, 900, user.getRole());

    }

    public LoginResult refresh(String rawRefreshToken) {

        RefreshTokenRotationResult rotatedToken =
                refreshTokenService.rotateRefreshToken(
                        rawRefreshToken
                );

        User user = rotatedToken.user();

        String accessToken =
                jwtService.generateAccessToken(
                        user,
                        rotatedToken.sessionId()
                );

        return new LoginResult(
                accessToken,
                rotatedToken.rawRefreshToken(),
                900,
                user.getRole()
        );
    }

    public void logout(String rawRefreshToken) {
        refreshTokenService.logout(rawRefreshToken);
    }



}
