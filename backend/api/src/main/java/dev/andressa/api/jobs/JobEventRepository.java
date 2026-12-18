package dev.andressa.api.jobs;

import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.UUID;

public interface JobEventRepository extends MongoRepository<JobEvent, String> {

    List<JobEvent> findByJobIdOrderByOccurredAtAscIdAsc(UUID jobId);
}