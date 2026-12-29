package dev.andressa.api.jobs;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;

@Slf4j
@Component
@RequiredArgsConstructor
public class JobCleanup {

    private final JobRepository repository;

    @Scheduled(cron = "0 0 4 * * *", zone = "America/Sao_Paulo")
    @Transactional
    public void deleteOldJobs() {
        Instant cutoff = Instant.now().minus(JobEventIndexes.RETENTION);
        int deleted = repository.deleteCreatedBefore(cutoff);
        log.info("Deleted {} old jobs", deleted);
    }
}