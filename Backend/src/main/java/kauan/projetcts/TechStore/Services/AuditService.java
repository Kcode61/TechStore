package kauan.projetcts.TechStore.Services;

import kauan.projetcts.TechStore.Domain.*;
import kauan.projetcts.TechStore.Exceptions.ProductNotFoundException;
import kauan.projetcts.TechStore.Exceptions.RegisterNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@RequiredArgsConstructor
@Service
public class AuditService {
    private final AuditLogRepository auditLogRepository;

    public AuditLog createDeleteLog(Produto produto, String reason, User user) {
        AuditLog log = new AuditLog();
        log.setAction(AuditAction.DELETE);
        log.setAuditId(produto.getId());
        log.setAuditType(AuditType.PRODUCT);
        log.setPerformedBy(new UserLogDTO(user.getUsername(), user.getCargo(), user.getEmail()));
        log.setProductName(produto.getProdutoNome());
        log.setCreatedAt(LocalDateTime.now());
        log.setReason(reason);
        return auditLogRepository.save(log);
    }

    public AuditLog createNewProductLog(Produto produto, String reason, User user) {
        AuditLog log = new AuditLog();
        log.setAction(AuditAction.CREATION);
        log.setAuditId(produto.getId());
        log.setAuditType(AuditType.PRODUCT);
        log.setPerformedBy(new UserLogDTO(user.getUsername(), user.getCargo(), user.getEmail()));
        log.setProductName(produto.getProdutoNome());
        log.setCreatedAt(LocalDateTime.now());
        log.setReason(reason);
        return auditLogRepository.save(log);
    }

    public List<AuditLog> listarRegistros() {
        return auditLogRepository.findAll();
    }

    public AuditLog buscarRegistroPorId(Long id) {
        Optional<AuditLog> RegistroBuscado = auditLogRepository.findById(id);
        if (RegistroBuscado.isEmpty()) {
            throw new RegisterNotFoundException("Registro de auditoria não encontrado: " + id);
        }
        return RegistroBuscado.get();
    }

}
