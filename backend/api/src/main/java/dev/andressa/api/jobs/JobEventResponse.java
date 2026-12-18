package dev.andressa.api.jobs;

import java.time.Instant;

public record JobEventResponse(
        JobStatus status,
        int attempt,
        String error,
        Instant occurredAt
) {
    static JobEventResponse from(JobEvent event) {
        return new JobEventResponse(
                event.getStatus(),
                event.getAttempt(),
                event.getError(),
                event.getOccurredAt()
        );
    }
}