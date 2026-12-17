package dev.andressa.api.jobs;

import org.springframework.data.mongodb.repository.MongoRepository;

public interface JobEventRepository extends MongoRepository<JobEvent, String> {
}