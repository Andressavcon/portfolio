package dev.andressa.api.jobs;

import lombok.RequiredArgsConstructor;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class JobService {

    private final JobRepository repository;
    private final ApplicationEventPublisher events;
    private final JobEventRepository eventRepository;

    @Transactional
    public Job create(boolean failOnPurpose) {
        Job job = repository.save(new Job(failOnPurpose));
        events.publishEvent(new JobEvent(job));
        events.publishEvent(new JobCreated(job.getId()));
        return job;
    }

    @Transactional(readOnly = true)
    public Optional<Job> find(UUID id) {
        return repository.findById(id);
    }

    public Optional<List<JobEvent>> history(UUID id) {
        if (!repository.existsById(id)) {
            return Optional.empty();
        }
        return Optional.of(eventRepository.findByJobIdOrderByOccurredAtAscIdAsc(id));
    }

    @Transactional
    public Job start(UUID id) {
        Job job = repository.findById(id).orElseThrow();
        job.start();
        events.publishEvent(new JobEvent(job));
        return job;
    }

    @Transactional
    public void complete(UUID id) {
        Job job = repository.findById(id).orElseThrow();
        job.complete();
        events.publishEvent(new JobEvent(job));
    }

    @Transactional
    public JobStatus fail(UUID id, String reason) {
        Job job = repository.findById(id).orElseThrow();
        job.fail(reason);
        events.publishEvent(new JobEvent(job));
        job.retryOrGiveUp();
        events.publishEvent(new JobEvent(job));
        return job.getStatus();
    }
}