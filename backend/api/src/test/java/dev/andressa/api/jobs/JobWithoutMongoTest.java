package dev.andressa.api.jobs;

import dev.andressa.api.ContainersConfig;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;
import org.springframework.dao.DataAccessResourceFailureException;
import org.springframework.test.context.bean.override.mockito.MockitoBean;

import java.time.Duration;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.awaitility.Awaitility.await;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

@SpringBootTest
@Import(ContainersConfig.class)
class JobWithoutMongoTest {

    @MockitoBean
    private JobEventRepository eventRepository;

    @Autowired
    private JobService service;

    @Test
    void queueKeepsWorkingWhenMongoIsDown() {
        when(eventRepository.insert(any(JobEvent.class)))
                .thenThrow(new DataAccessResourceFailureException("Mongo is down"));

        UUID id = service.create(false).getId();

        await().atMost(Duration.ofSeconds(15))
                .untilAsserted(() -> assertThat(service.find(id).orElseThrow().getStatus())
                        .isEqualTo(JobStatus.DONE));
    }
}