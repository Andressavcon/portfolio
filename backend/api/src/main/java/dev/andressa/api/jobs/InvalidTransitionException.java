package dev.andressa.api.jobs;

public class InvalidTransitionException extends RuntimeException {

    public InvalidTransitionException(JobStatus from, JobStatus to) {
        super("Invalid transition: " + from + " -> " + to);
    }
}
