package dev.andressa.api.claims;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ClaimService {

    private final ClaimRepository repository;

    @Transactional(readOnly = true)
    public List<Claim> listarEmOrdem() {
        return repository.findAllByOrderByOrdemAsc();
    }
}