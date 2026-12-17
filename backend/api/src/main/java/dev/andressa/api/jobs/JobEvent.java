package dev.andressa.api.jobs;

import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;
import java.util.UUID;

@Document("job_events")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class JobEvent {

    @Id
    private String id;

    private UUID jobId;
    private JobStatus status;
    private int attempt;
    private String error;
    private Instant occurredAt;

    public JobEvent(Job job) {
        this.jobId = job.getId();
        this.status = job.getStatus();
        this.attempt = job.getAttempts();
        this.error = job.getLastError();
        this.occurredAt = job.getUpdatedAt();
    }
}