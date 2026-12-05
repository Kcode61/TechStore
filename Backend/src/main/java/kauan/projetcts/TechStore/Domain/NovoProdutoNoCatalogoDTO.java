package kauan.projetcts.TechStore.Domain;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

public record NovoProdutoNoCatalogoDTO(

    @NotBlank
    @Size(max = 100)
    String nome,

    @Positive
    double review,

    @Positive
    int valor,

    @NotBlank
    @Size(max = 1000)
    String descricao,

    @NotBlank
    String imagem,

    @NotNull
    ProdutoCategoria produtoCategoria

) {
}