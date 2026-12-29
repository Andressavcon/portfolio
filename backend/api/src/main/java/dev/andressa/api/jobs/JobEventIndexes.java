package dev.andressa.api.jobs;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.dao.DataAccessException;
import org.springframework.data.domain.Sort;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.index.Index;
import org.springframework.data.mongodb.core.index.IndexOperations;
import org.springframework.stereotype.Component;

import java.time.Duration;

@Slf4j
@Component
@RequiredArgsConstructor
public class JobEventIndexes {

    static final String BY_JOB = "job_events_job_id";
    static final String EXPIRY = "job_events_expiry";
    static final Duration RETENTION = Duration.ofDays(7);

    private final MongoTemplate mongoTemplate;

    @EventListener(ApplicationReadyEvent.class)
    public void create() {
        try {
            IndexOperations indexes = mongoTemplate.indexOps(JobEvent.class);
            indexes.createIndex(new Index("jobId", Sort.Direction.ASC).named(BY_JOB));
            indexes.createIndex(new Index("occurredAt", Sort.Direction.ASC).named(EXPIRY).expire(RETENTION));
        } catch (DataAccessException e) {
            log.warn("Could not create job event indexes: {}", e.getMessage());
        }
    }
}