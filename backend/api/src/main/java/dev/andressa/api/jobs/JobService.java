package dev.andressa.api.jobs;

import lombok.RequiredArgsConstructor;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class JobService {

    private final JobRepository repository;
    private final ApplicationEventPublisher events;

    @Transactional
    public Job create(boolean failOnPurpose) {
        Job job = repository.save(new Job(failOnPurpose));
        events.publishEvent(new JobCreated(job.getId()));
        return job;
    }

    @Transactional(readOnly = true)
    public Optional<Job> find(UUID id) {
        return repository.findById(id);
    }
}