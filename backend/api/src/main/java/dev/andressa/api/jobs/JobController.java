package dev.andressa.api.jobs;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.net.URI;
import java.util.List;
import java.util.UUID;

@Tag(name = "Jobs", description = "Experimento da fila: crie um job e acompanhe os estados")
@RestController
@RequestMapping("/api/jobs")
@RequiredArgsConstructor
public class JobController {

    private final JobService service;
    private final JobStream stream;

    @Operation(summary = "Cria um job e envia para a fila")
    @ApiResponse(responseCode = "202", description = "Job aceito e enviado para a fila")
    @PostMapping
    public ResponseEntity<JobResponse> create(
            @RequestParam(defaultValue = "false") boolean failOnPurpose) {
        Job job = service.create(failOnPurpose);
        return ResponseEntity.accepted()
                .location(URI.create("/api/jobs/" + job.getId()))
                .body(JobResponse.from(job));
    }

    @Operation(summary = "Mostra o estado atual de um job")
    @GetMapping("/{id}")
    public ResponseEntity<JobResponse> find(@PathVariable UUID id) {
        return ResponseEntity.of(service.find(id).map(JobResponse::from));
    }

    @Operation(summary = "Lista o histórico de estados de um job")
    @GetMapping("/{id}/events")
    public ResponseEntity<List<JobEventResponse>> events(@PathVariable UUID id) {
        return ResponseEntity.of(service.history(id)
                .map(events -> events.stream().map(JobEventResponse::from).toList()));
    }

    @Operation(summary = "Transmite ao vivo os estados de um job (SSE)")
    @GetMapping(path = "/{id}/stream", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    public ResponseEntity<SseEmitter> stream(@PathVariable UUID id) {
        return ResponseEntity.of(stream.open(id));
    }
}