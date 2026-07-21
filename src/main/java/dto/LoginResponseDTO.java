package dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import model.RoleEnum;

@Data
@AllArgsConstructor
public class LoginResponseDTO {
    private String accessToken;
    private long expiresInSeconds;
    private RoleEnum role;
}
