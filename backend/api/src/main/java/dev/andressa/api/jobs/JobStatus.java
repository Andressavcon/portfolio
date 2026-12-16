package dev.andressa.api.jobs;

import java.util.Set;

public enum JobStatus {
    PENDING,
    PROCESSING,
    DONE,
    FAILED,
    RETRYING,
    DEAD_LETTER;

    public Set<JobStatus> next() {
        return switch (this) {
            case PENDING, RETRYING -> Set.of(PROCESSING);
            case PROCESSING -> Set.of(DONE, FAILED);
            case FAILED -> Set.of(RETRYING, DEAD_LETTER);
            case DONE, DEAD_LETTER -> Set.of();
        };
    }

    public boolean canMoveTo(JobStatus target) {
        return next().contains(target);
    }

    public boolean isFinal() {
        return next().isEmpty();
    }
}