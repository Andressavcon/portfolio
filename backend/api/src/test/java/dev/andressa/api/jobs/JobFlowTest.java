package dev.andressa.api.jobs;

import dev.andressa.api.ContainersConfig;
import org.junit.jupiter.api.Test;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;

import java.time.Duration;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.awaitility.Awaitility.await;

@SpringBootTest
@Import(ContainersConfig.class)
class JobFlowTest {

    @Autowired
    private JobService service;

    @Autowired
    private RabbitTemplate rabbitTemplate;

    @Test
    void completesJobThroughTheQueue() {
        UUID id = service.create(false).getId();

        awaitStatus(id, JobStatus.DONE, Duration.ofSeconds(15));

        assertThat(find(id).getAttempts()).isEqualTo(1);
    }

    @Test
    void sendsJobToDeadLetterAfterMaxAttempts() {
        UUID id = service.create(true).getId();

        awaitStatus(id, JobStatus.DEAD_LETTER, Duration.ofSeconds(40));

        assertThat(find(id).getAttempts()).isEqualTo(Job.MAX_ATTEMPTS);
        assertThat(rabbitTemplate.receiveAndConvert(JobQueueConfig.DEAD, 5_000))
                .isEqualTo(id.toString());

        await().atMost(Duration.ofSeconds(5))
                .untilAsserted(() -> assertThat(service.history(id).orElseThrow())
                        .extracting(JobEvent::getStatus)
                        .containsExactly(
                                JobStatus.PENDING,
                                JobStatus.PROCESSING, JobStatus.FAILED, JobStatus.RETRYING,
                                JobStatus.PROCESSING, JobStatus.FAILED, JobStatus.RETRYING,
                                JobStatus.PROCESSING, JobStatus.FAILED, JobStatus.DEAD_LETTER));
    }

    @Test
    void hasNoHistoryForUnknownJob() {
        assertThat(service.history(UUID.randomUUID())).isEmpty();
    }

    @Test
    void sendsUnreadableMessageToDeadLetter() {
        rabbitTemplate.convertAndSend(
                JobQueueConfig.EXCHANGE, JobQueueConfig.PROCESS, "not-a-uuid");

        assertThat(rabbitTemplate.receiveAndConvert(JobQueueConfig.DEAD, 10_000))
                .isEqualTo("not-a-uuid");
    }

    private void awaitStatus(UUID id, JobStatus expected, Duration timeout) {
        await().atMost(timeout)
                .untilAsserted(() -> assertThat(find(id).getStatus()).isEqualTo(expected));
    }

    private Job find(UUID id) {
        return service.find(id).orElseThrow();
    }
}