package dev.andressa.api.jobs;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionalEventListener;

@Component
@RequiredArgsConstructor
public class JobEventRecorder {

    private final JobEventRepository repository;

    @TransactionalEventListener
    public void save(JobEvent event) {
        repository.insert(event);
    }
}