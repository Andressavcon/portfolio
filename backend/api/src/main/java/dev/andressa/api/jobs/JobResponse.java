package dev.andressa.api.jobs;

import java.time.Instant;
import java.util.UUID;

public record JobResponse(
        UUID id,
        JobStatus status,
        int attempts,
        boolean failOnPurpose,
        String lastError,
        Instant createdAt,
        Instant updatedAt
) {
    static JobResponse from(Job job) {
        return new JobResponse(
                job.getId(),
                job.getStatus(),
                job.getAttempts(),
                job.isFailOnPurpose(),
                job.getLastError(),
                job.getCreatedAt(),
                job.getUpdatedAt()
        );
    }
}