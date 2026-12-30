package dev.andressa.api.phrases;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.time.Instant;

@Slf4j
@Component
@RequiredArgsConstructor
public class PhraseCleanup {

    private static final Duration RETENTION = Duration.ofDays(7);

    private final PhraseRepository repository;

    @Scheduled(cron = "0 10 4 * * *", zone = "America/Sao_Paulo")
    @Transactional
    public void deleteOldPhrases() {
        Instant cutoff = Instant.now().minus(RETENTION);
        repository.deleteHistoryCreatedBefore(cutoff);
        int deleted = repository.deleteCreatedBefore(cutoff);
        repository.deleteOrphanRevisions();
        log.info("Deleted {} old phrases", deleted);
    }
}