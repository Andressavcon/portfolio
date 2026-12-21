package dev.andressa.api.config;

import org.springframework.boot.mongodb.autoconfigure.MongoClientSettingsBuilderCustomizer;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import static java.util.concurrent.TimeUnit.SECONDS;

@Configuration
public class MongoTimeoutConfig {

    @Bean
    MongoClientSettingsBuilderCustomizer mongoTimeouts() {
        return builder -> builder
                .applyToClusterSettings(cluster -> cluster
                        .serverSelectionTimeout(3, SECONDS))
                .applyToSocketSettings(socket -> socket
                        .connectTimeout(3, SECONDS)
                        .readTimeout(5, SECONDS))
                .applyToConnectionPoolSettings(pool -> pool
                        .maxWaitTime(3, SECONDS));
    }
}