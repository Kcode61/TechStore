package kauan.projetcts.TechStore.Domain;

import jakarta.validation.constraints.NotBlank;

public record DeleteProductDTO(@NotBlank String reason) {
}
