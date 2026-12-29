package dev.andressa.api.jobs;

import dev.andressa.api.ContainersConfig;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;
import org.springframework.dao.DataAccessResourceFailureException;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.index.IndexInfo;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatCode;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

@SpringBootTest
@Import(ContainersConfig.class)
class JobEventIndexesTest {

    @Autowired
    private MongoTemplate mongoTemplate;

    @Test
    void createsIndexForJobId() {
        assertThat(find(JobEventIndexes.BY_JOB).isIndexForFields(List.of("jobId"))).isTrue();
    }

    @Test
    void expiresOldEvents() {
        assertThat(find(JobEventIndexes.EXPIRY).getExpireAfter())
                .contains(JobEventIndexes.RETENTION);
    }

    @Test
    void doesNotStopTheApiWhenMongoIsDown() {
        MongoTemplate brokenTemplate = mock(MongoTemplate.class);
        when(brokenTemplate.indexOps(JobEvent.class))
                .thenThrow(new DataAccessResourceFailureException("Mongo is down"));

        assertThatCode(() -> new JobEventIndexes(brokenTemplate).create())
                .doesNotThrowAnyException();
    }

    private IndexInfo find(String name) {
        return mongoTemplate.indexOps(JobEvent.class).getIndexInfo().stream()
                .filter(index -> index.getName().equals(name))
                .findFirst()
                .orElseThrow();
    }
}