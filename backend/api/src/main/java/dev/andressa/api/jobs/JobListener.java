package dev.andressa.api.jobs;

import lombok.RequiredArgsConstructor;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.stereotype.Component;

import java.util.UUID;

@Component
@RequiredArgsConstructor
public class JobListener {

    private final JobService service;
    private final JobWorker worker;
    private final RabbitTemplate rabbitTemplate;

    @RabbitListener(queues = JobQueueConfig.PROCESS)
    public void handle(String message) {
        UUID id = UUID.fromString(message);
        Job job = service.start(id);
        try {
            worker.run(job);
        } catch (RuntimeException e) {
            JobStatus status = service.fail(id, e.getMessage());
            String queue = status == JobStatus.RETRYING ? JobQueueConfig.RETRY : JobQueueConfig.DEAD;
            rabbitTemplate.convertAndSend(JobQueueConfig.EXCHANGE, queue, message);
            return;
        }
        service.complete(id);
    }
}