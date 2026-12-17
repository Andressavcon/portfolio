package dev.andressa.api.jobs;

import org.springframework.amqp.core.Binding;
import org.springframework.amqp.core.BindingBuilder;
import org.springframework.amqp.core.DirectExchange;
import org.springframework.amqp.core.Queue;
import org.springframework.amqp.core.QueueBuilder;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class JobQueueConfig {

    public static final String EXCHANGE = "jobs";
    public static final String PROCESS = "jobs.process";
    public static final String RETRY = "jobs.retry";
    public static final String DEAD = "jobs.dead";

    private static final int RETRY_DELAY_MS = 5_000;
    private static final int DEAD_TTL_MS = 604_800_000;
    private static final int DEAD_MAX_LENGTH = 100;

    @Bean
    DirectExchange jobsExchange() {
        return new DirectExchange(EXCHANGE);
    }

    @Bean
    Queue processQueue() {
        return QueueBuilder.durable(PROCESS)
                .deadLetterExchange(EXCHANGE)
                .deadLetterRoutingKey(DEAD)
                .build();
    }

    @Bean
    Queue retryQueue() {
        return QueueBuilder.durable(RETRY)
                .ttl(RETRY_DELAY_MS)
                .deadLetterExchange(EXCHANGE)
                .deadLetterRoutingKey(PROCESS)
                .build();
    }

    @Bean
    Queue deadQueue() {
        return QueueBuilder.durable(DEAD)
                .ttl(DEAD_TTL_MS)
                .maxLength(DEAD_MAX_LENGTH)
                .build();
    }

    @Bean
    Binding processBinding() {
        return BindingBuilder.bind(processQueue()).to(jobsExchange()).with(PROCESS);
    }

    @Bean
    Binding retryBinding() {
        return BindingBuilder.bind(retryQueue()).to(jobsExchange()).with(RETRY);
    }

    @Bean
    Binding deadBinding() {
        return BindingBuilder.bind(deadQueue()).to(jobsExchange()).with(DEAD);
    }
}