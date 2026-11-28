package dev.andressa.api.claims;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@Tag(name = "Afirmações", description = "As 12 afirmações do currículo que o visitante pode testar")
@RestController
@RequestMapping("/api/claims")
public class ClaimController {

    private final ClaimService service;

    public ClaimController(ClaimService service) {
        this.service = service;
    }

    @Operation(summary = "Lista as afirmações na ordem de exibição")
    @GetMapping
    public List<ClaimResponse> listar() {
        return service.listarEmOrdem().stream()
                .map(ClaimResponse::from)
                .toList();
    }
}