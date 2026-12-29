package dev.andressa.api.jobs;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionalEventListener;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.io.IOException;
import java.time.Duration;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

@Component
@RequiredArgsConstructor
public class JobStream {

    private static final Duration TIMEOUT = Duration.ofMinutes(1);

    private final JobService service;
    private final Map<SseEmitter, UUID> emitters = new ConcurrentHashMap<>();

    public synchronized Optional<SseEmitter> open(UUID id) {
        return service.find(id).map(job -> {
            SseEmitter emitter = new SseEmitter(TIMEOUT.toMillis());
            emitter.onTimeout(emitter::complete);
            emitter.onCompletion(() -> emitters.remove(emitter));
            emitters.put(emitter, id);
            send(emitter, new JobEvent(job));
            return emitter;
        });
    }

    @TransactionalEventListener
    public synchronized void publish(JobEvent event) {
        emitters.forEach((emitter, jobId) -> {
            if (jobId.equals(event.getJobId())) {
                send(emitter, event);
            }
        });
    }

    private void send(SseEmitter emitter, JobEvent event) {
        try {
            emitter.send(JobEventResponse.from(event));
            if (event.getStatus().isFinal()) {
                emitters.remove(emitter);
                emitter.complete();
            }
        } catch (IOException | IllegalStateException e) {
            emitters.remove(emitter);
        }
    }
}