package kauan.projetcts.TechStore.Controllers;

import io.github.resilience4j.ratelimiter.annotation.RateLimiter;
import jakarta.validation.constraints.NotBlank;
import kauan.projetcts.TechStore.Domain.*;
import kauan.projetcts.TechStore.Services.ProductService;
import kauan.projetcts.TechStore.Services.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/catalogo")
@RateLimiter(name = "apiproducts")

public class ProductController {
    @Autowired
    private ProductService productService;
    @Autowired
    private UserService userService;

    @PatchMapping("/{id}")
    public ResponseEntity<Produto> atualizarProduto(@PathVariable int id, @RequestBody NovoProdutoDTO novoProdutoDTO) {

        return ResponseEntity.ok(productService.atualizarProdutoDoCatalogo(id, novoProdutoDTO));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deletarProdutoDoCatalogo(
            @PathVariable int id,
            @RequestParam @NotBlank String  reason,
            Authentication authentication) {

        User user = userService.GetUsuarioLogado(authentication);

        productService.removerProdutoDoCatalogo(id, reason, user);

        return ResponseEntity.noContent().build();
    }

    @PostMapping("/{id}/review")
    public ResponseEntity<Void> adicionarReview(Authentication authentication,
                                                @PathVariable int id,
                                                @RequestParam double nota) {
        User user = userService.GetUsuarioLogado(authentication);
        productService.adicionarReview(nota, id, user);

        return ResponseEntity.ok().build();
    }

    @GetMapping
    public ResponseEntity<List<Produto>> listarProdutos() {
        return ResponseEntity.ok(productService.listarProdutosDoCatalogo());
    }

    @PostMapping("/adicionarproduto")
    public ResponseEntity<AuditLog> adicionarProduto(
            @RequestBody NovoProdutoNoCatalogoDTO dto,
            @RequestParam(required = false) @NotBlank String reason,
            Authentication authentication) {

        User user = userService.GetUsuarioLogado(authentication);

        var produto = productService.adicionarProdutoAoCatalogo(dto, reason, user);

        return ResponseEntity.status(HttpStatus.CREATED).body(produto);
    }

    @GetMapping("/filtrarprodutos")
    public ResponseEntity<List<Produto>> filtrarProdutosPorReviews() {
        return ResponseEntity.ok(productService.filtrarProdutosPorReviews());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Produto> buscarProdutoPorId(@PathVariable int id) {
        return ResponseEntity.ok(productService.buscarProdutoPorId(id));
    }

}
