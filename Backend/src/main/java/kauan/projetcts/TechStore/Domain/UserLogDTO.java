package kauan.projetcts.TechStore.Domain;

import jakarta.persistence.Embeddable;
import lombok.Getter;
import lombok.Setter;

@Embeddable
@Getter
@Setter
public class UserLogDTO {

    private String userName;
    private Cargo cargo;
    private String email;

    protected UserLogDTO() {}

    public UserLogDTO(String userName, Cargo cargo, String email) {
        this.userName = userName;
        this.cargo = cargo;
        this.email = email;
    }
}