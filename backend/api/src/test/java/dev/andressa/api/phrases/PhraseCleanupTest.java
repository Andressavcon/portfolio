package dev.andressa.api.phrases;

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
class PhraseCleanupTest {

    @Autowired
    private PhraseCleanup cleanup;

    @Autowired
    private PhraseService service;

    @Autowired
    private JdbcTemplate jdbcTemplate;

    @Test
    void deletesOldPhrasesWithTheirHistory() {
        UUID recent = service.create("recent").getId();
        UUID old = service.create("old").getId();
        long oldRevision = service.history(old).getFirst().number();
        jdbcTemplate.update(
                "UPDATE phrase SET created_at = now() - interval '8 days' WHERE id = ?", old);

        cleanup.deleteOldPhrases();

        assertThat(service.history(old)).isEmpty();
        assertThat(service.edit(old, "new")).isEmpty();
        assertThat(jdbcTemplate.queryForObject(
                "SELECT count(*) FROM revision WHERE id = ?", Integer.class, oldRevision))
                .isZero();
        assertThat(service.history(recent)).hasSize(1);
    }
}