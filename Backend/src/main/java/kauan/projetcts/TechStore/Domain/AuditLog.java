package kauan.projetcts.TechStore.Domain;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;

@Entity
@Table(name = "audit_logs")
@Getter
@Setter
public class AuditLog {

    @Id
    @GeneratedValue()
    private Long id;
    private String productName;
    @Enumerated(EnumType.STRING)
    private AuditAction action;

    @Enumerated(EnumType.STRING)
    private AuditType auditType;

    private int auditId;
    @Embedded
    private UserLogDTO performedBy;

    private String reason;

    private LocalDateTime createdAt;
}