package dev.andressa.api.jobs;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.persistence.Version;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "job")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class Job {

    public static final int MAX_ATTEMPTS = 3;

    @Id
    private UUID id;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private JobStatus status;

    @Column(nullable = false)
    private int attempts;

    @Column(name = "fail_on_purpose", nullable = false)
    private boolean failOnPurpose;

    @Column(name = "last_error", length = 300)
    private String lastError;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    @Version
    private Long version;

    public Job(boolean failOnPurpose) {
        this.id = UUID.randomUUID();
        this.status = JobStatus.PENDING;
        this.failOnPurpose = failOnPurpose;
        this.createdAt = Instant.now();
        this.updatedAt = this.createdAt;
    }

    public void start() {
        moveTo(JobStatus.PROCESSING);
        attempts++;
        lastError = null;
    }

    public void complete() {
        moveTo(JobStatus.DONE);
        lastError = null;
    }

    public void fail(String reason) {
        moveTo(JobStatus.FAILED);
        lastError = reason;
    }

    public void retryOrGiveUp() {
        moveTo(attempts < MAX_ATTEMPTS ? JobStatus.RETRYING : JobStatus.DEAD_LETTER);
    }

    private void moveTo(JobStatus target) {
        if (!status.canMoveTo(target)) {
            throw new InvalidTransitionException(status, target);
        }
        status = target;
        updatedAt = Instant.now();
    }
}