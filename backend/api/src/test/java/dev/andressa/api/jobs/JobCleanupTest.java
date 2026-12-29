package dev.andressa.api.jobs;

import dev.andressa.api.ContainersConfig;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;
import org.springframework.jdbc.core.JdbcTemplate;

import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest
@Import(ContainersConfig.class)
class JobCleanupTest {

    @Autowired
    private JobCleanup cleanup;

    @Autowired
    private JobRepository repository;

    @Autowired
    private JdbcTemplate jdbcTemplate;

    @Test
    void deletesOnlyJobsOlderThanSevenDays() {
        UUID recent = repository.save(new Job(false)).getId();
        UUID old = repository.save(new Job(false)).getId();
        jdbcTemplate.update(
                "UPDATE job SET created_at = now() - interval '8 days' WHERE id = ?", old);

        cleanup.deleteOldJobs();

        assertThat(repository.existsById(old)).isFalse();
        assertThat(repository.existsById(recent)).isTrue();
    }
}