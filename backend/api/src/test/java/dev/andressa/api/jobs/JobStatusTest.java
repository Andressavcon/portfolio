package dev.andressa.api.jobs;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

import static org.assertj.core.api.Assertions.assertThat;

class JobStatusTest {

    @ParameterizedTest
    @CsvSource({
            "PENDING, PROCESSING",
            "PROCESSING, DONE",
            "PROCESSING, FAILED",
            "FAILED, RETRYING",
            "FAILED, DEAD_LETTER",
            "RETRYING, PROCESSING"
    })
    void allowsValidTransitions(JobStatus from, JobStatus to) {
        assertThat(from.canMoveTo(to)).isTrue();
    }

    @ParameterizedTest
    @CsvSource({
            "PENDING, DONE",
            "DONE, PROCESSING",
            "DEAD_LETTER, RETRYING",
            "PROCESSING, PENDING"
    })
    void blocksInvalidTransitions(JobStatus from, JobStatus to) {
        assertThat(from.canMoveTo(to)).isFalse();
    }

    @Test
    void onlyDoneAndDeadLetterAreFinal() {
        assertThat(JobStatus.DONE.isFinal()).isTrue();
        assertThat(JobStatus.DEAD_LETTER.isFinal()).isTrue();
        assertThat(JobStatus.FAILED.isFinal()).isFalse();
    }
}