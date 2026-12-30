package dev.andressa.api.phrases;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.dao.OptimisticLockingFailureException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.net.URI;
import java.util.List;
import java.util.UUID;

@Tag(name = "Frases", description = "Experimento do Envers: edite uma frase, veja as versões e reverta")
@RestController
@RequestMapping("/api/phrases")
@RequiredArgsConstructor
public class PhraseController {

    private final PhraseService service;

    @Operation(summary = "Cria uma frase")
    @ApiResponse(responseCode = "201", description = "Frase criada")
    @PostMapping
    public ResponseEntity<PhraseResponse> create(@Valid @RequestBody PhraseRequest request) {
        Phrase phrase = service.create(request.content());
        return ResponseEntity.created(URI.create("/api/phrases/" + phrase.getId()))
                .body(PhraseResponse.from(phrase));
    }

    @Operation(summary = "Edita a frase e gera uma nova versão")
    @PutMapping("/{id}")
    public ResponseEntity<PhraseResponse> edit(
            @PathVariable UUID id,
            @Valid @RequestBody PhraseRequest request) {
        return ResponseEntity.of(service.edit(id, request.content()).map(PhraseResponse::from));
    }

    @Operation(summary = "Lista as versões da frase")
    @GetMapping("/{id}/revisions")
    public ResponseEntity<List<PhraseRevision>> revisions(@PathVariable UUID id) {
        List<PhraseRevision> revisions = service.history(id);
        return revisions.isEmpty()
                ? ResponseEntity.notFound().build()
                : ResponseEntity.ok(revisions);
    }

    @Operation(summary = "Reverte para uma versão anterior, criando uma nova")
    @PostMapping("/{id}/revert/{number}")
    public ResponseEntity<PhraseResponse> revert(@PathVariable UUID id, @PathVariable long number) {
        return ResponseEntity.of(service.revert(id, number).map(PhraseResponse::from));
    }

    @ExceptionHandler(OptimisticLockingFailureException.class)
    @ResponseStatus(HttpStatus.CONFLICT)
    void conflict() {
    }
}