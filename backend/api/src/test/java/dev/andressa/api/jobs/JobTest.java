package dev.andressa.api.jobs;

import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class JobTest {

    @Test
    void startsPendingWithNoAttempts() {
        Job job = new Job(false);

        assertThat(job.getStatus()).isEqualTo(JobStatus.PENDING);
        assertThat(job.getAttempts()).isZero();
    }

    @Test
    void happyPathEndsDone() {
        Job job = new Job(false);

        job.start();
        job.complete();

        assertThat(job.getStatus()).isEqualTo(JobStatus.DONE);
        assertThat(job.getAttempts()).isEqualTo(1);
    }

    @Test
    void retriesUntilMaxAttemptsThenGoesToDeadLetter() {
        Job job = new Job(true);

        for (int i = 1; i < Job.MAX_ATTEMPTS; i++) {
            job.start();
            job.fail("boom");
            job.retryOrGiveUp();
            assertThat(job.getStatus()).isEqualTo(JobStatus.RETRYING);
        }
        job.start();
        job.fail("boom");
        job.retryOrGiveUp();

        assertThat(job.getStatus()).isEqualTo(JobStatus.DEAD_LETTER);
        assertThat(job.getAttempts()).isEqualTo(Job.MAX_ATTEMPTS);
        assertThat(job.getLastError()).isEqualTo("boom");
    }

    @Test
    void refusesToCompleteWithoutStarting() {
        Job job = new Job(false);

        assertThatThrownBy(job::complete)
                .isInstanceOf(InvalidTransitionException.class)
                .hasMessage("Invalid transition: PENDING -> DONE");
    }
}