package dev.andressa.api.claims;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Service
public class ClaimService {

    private final ClaimRepository repository;

    public ClaimService(ClaimRepository repository) {
        this.repository = repository;
    }

    @Transactional(readOnly = true)
    public List<Claim> listarEmOrdem() {
        return repository.findAllByOrderByOrdemAsc();
    }
}