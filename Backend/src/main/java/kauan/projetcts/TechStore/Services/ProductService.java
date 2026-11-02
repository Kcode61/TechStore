package kauan.projetcts.TechStore.Services;

import kauan.projetcts.TechStore.Domain.*;
import kauan.projetcts.TechStore.Exceptions.ProductAlreadyReviewedException;
import kauan.projetcts.TechStore.Exceptions.ProductNotFoundException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.stereotype.Service;

import java.util.Comparator;
import java.util.List;
import java.util.Optional;

@Service
public class ProductService {
    @Autowired
    ProdutoRepository produtoRepository;
    @Autowired
    CarrinhoItemRepository carrinhoItemRepository;
    @Autowired
    UserRepository userRepository;
    @Autowired
    ReviewRepository reviewRepository;
    @Autowired
    private AuditService auditService;

    public List<Produto> listarProdutosDoCatalogo() {
        return produtoRepository.findAll();
    }

    @Transactional
    public void adicionarReview(double novaNota, int id, User user) {
        if (Double.isNaN(novaNota) || Double.isInfinite(novaNota) || novaNota < 0 || novaNota > 5) {
            throw new IllegalArgumentException("Nota deve estar entre 0 e 5");
        }

        Optional<Produto> produtoBuscado = produtoRepository.findById(id);

        if (produtoBuscado.isEmpty()) {
            throw new ProductNotFoundException("Produto não encontrado: " + id);
        }

        Produto produto = produtoBuscado.get();

        if (reviewRepository.existsByUserIdAndProdutoId(user.getId(), produto.getId())) {
            throw new ProductAlreadyReviewedException("Usuário já avaliou este produto");
        }

        double mediaAtual = produto.getProdutoReview();
        int quantidadeAtual = produto.getReviewsCount();

        double novaMedia = ((mediaAtual * quantidadeAtual) + novaNota) / (quantidadeAtual + 1);

        produto.setProdutoReview(novaMedia);
        produto.setReviewsCount(quantidadeAtual + 1);

        produtoRepository.save(produto);

        Review review = new Review();
        review.setNota(novaNota);
        review.setUser(user);
        review.setProduto(produto);
        reviewRepository.save(review);
    }

    @Transactional
    public AuditLog removerProdutoDoCatalogo(int id, String reason, User user) {
        Optional<Produto> produtoBuscado = produtoRepository.findById(id);

        if (produtoBuscado.isEmpty()) {
            throw new ProductNotFoundException("Produto não encontrado: " + id);
        }
        var itens = carrinhoItemRepository.findByProduto_Id(id);
        for (CarrinhoItem item : itens) {
            Carrinho carrinho = item.getCarrinho();
            if (carrinho != null) {
                carrinho.getCarrinhoItemList().removeIf(ci -> ci.getItemId() == item.getItemId());
                if (carrinho.getUser() != null) {
                    userRepository.save(carrinho.getUser());
                }
            } else {

                carrinhoItemRepository.delete(item);
            }
        }
        Produto produto = produtoBuscado.get();
        AuditLog log = auditService.createDeleteLog(produto, reason, user);
        reviewRepository.deleteByProdutoId(id);
        produtoRepository.deleteById(id);
        return log;
    }

    public Produto buscarProdutoPorId(int id) {
        Optional<Produto> produtoBuscado = produtoRepository.findById(id);
        if (produtoBuscado.isEmpty()) {
            throw new ProductNotFoundException("Produto não encontrado: " + id);
        }
        return produtoBuscado.get();
    }

    @Transactional
    public AuditLog adicionarProdutoAoCatalogo(NovoProdutoNoCatalogoDTO dto, String reason, User user) {

        Produto produtoNovo = new Produto();

        produtoNovo.setProdutoNome(dto.nome());
        produtoNovo.setProdutoValor(dto.valor());
        produtoNovo.setProdutoCategoria(dto.produtoCategoria());
        produtoNovo.setProdutoDescricao(dto.descricao());
        produtoNovo.setProdutoImage(dto.imagem());
        produtoNovo.setProdutoReview(dto.review());
        Produto produtoSalvo = produtoRepository.save(produtoNovo);
        AuditLog log = auditService.createNewProductLog(produtoNovo, reason, user);

        return log;
    }

    public List<Produto> filtrarProdutosPorReviews() {
        List<Produto> catalogo = produtoRepository.findAll();

        return catalogo.stream().sorted(Comparator.comparing(Produto::getReviewsCount).reversed()).limit(10).toList();
    }

    public Produto atualizarProdutoDoCatalogo(int id, NovoProdutoDTO novoProdutoDTO) {

        Produto produtoBuscado = buscarProdutoPorId(id);

        produtoBuscado.setProdutoValor(novoProdutoDTO.novoValor());
        produtoBuscado.setProdutoNome(novoProdutoDTO.novoNome());
        produtoBuscado.setProdutoDescricao(novoProdutoDTO.novaDescricao());
        return produtoRepository.save(produtoBuscado);
    }
}
