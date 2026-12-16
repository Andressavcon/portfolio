package dev.andressa.api.jobs;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.time.Duration;

@Component
public class JobWorker {

    private final Duration duration;

    public JobWorker(@Value("${prova.jobs.duration:2s}") Duration duration) {
        this.duration = duration;
    }

    public void run(Job job) {
        try {
            Thread.sleep(duration);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new IllegalStateException("Job interrupted", e);
        }
        if (job.isFailOnPurpose()) {
            throw new IllegalStateException("Failed on purpose");
        }
    }
}