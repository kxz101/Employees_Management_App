package service;

import dto.LoginResponseDTO;
import dto.LoginResult;
import dto.UserLoginDTO;
import model.User;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import repo.UserRepo;

import java.util.Optional;

@Service
public class AuthService {

    private final UserRepo userRepo;
    private final PasswordEncoder passwordEncoder;
    private final JWTService jwtService;
    private final RefreshTokenService refreshTokenService;


    public AuthService(UserRepo userRepo, PasswordEncoder passwordEncoder, JWTService jwtService, RefreshTokenService refreshTokenService) {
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

        String rawRefreshToken = refreshTokenService.generateRefreshToken(user);
        String accessToken = jwtService.generateToken(user);

        return new LoginResult(accessToken, rawRefreshToken, 900, user.getRole());

    }


}
