package dev.andressa.api.jobs;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;

import java.time.Instant;
import java.util.UUID;

public interface JobRepository extends JpaRepository<Job, UUID> {

    @Modifying
    @Query("delete from Job j where j.createdAt < :cutoff")
    int deleteCreatedBefore(Instant cutoff);
}