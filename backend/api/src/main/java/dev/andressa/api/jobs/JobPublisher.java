package dev.andressa.api.jobs;

import lombok.RequiredArgsConstructor;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionalEventListener;

@Component
@RequiredArgsConstructor
public class JobPublisher {

    private final RabbitTemplate rabbitTemplate;

    @TransactionalEventListener
    public void publish(JobCreated event) {
        rabbitTemplate.convertAndSend(
                JobQueueConfig.EXCHANGE, JobQueueConfig.PROCESS, event.id().toString());
    }
}