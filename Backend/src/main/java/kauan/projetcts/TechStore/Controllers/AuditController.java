package kauan.projetcts.TechStore.Controllers;

import kauan.projetcts.TechStore.Domain.AuditLog;
import kauan.projetcts.TechStore.Services.AuditService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/admin/audit")
@RequiredArgsConstructor
public class AuditController {
    private final AuditService auditService;

    @GetMapping
    public ResponseEntity<List<AuditLog>> ListarRegistros() {
        return ResponseEntity.ok(auditService.listarRegistros());
    }

    @GetMapping("/{id}")
    public ResponseEntity<AuditLog> FiltrarRegistroEspecifico(@PathVariable Long id) {
        return ResponseEntity.ok(auditService.buscarRegistroPorId(id));
    }
}
