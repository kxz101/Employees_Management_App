package dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import model.RoleEnum;

@Data
@AllArgsConstructor
public class LoginResult {

    private  String accessToken;
    private String refreshToken;
    private long expiresInSeconds;
    private RoleEnum role;
}
