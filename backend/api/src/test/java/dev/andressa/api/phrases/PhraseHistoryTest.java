package dev.andressa.api.phrases;

import dev.andressa.api.ContainersConfig;
import org.hibernate.envers.RevisionType;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;

import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest
@Import(ContainersConfig.class)
class PhraseHistoryTest {

    @Autowired
    private PhraseService service;

    @Test
    void recordsOneRevisionPerChange() {
        UUID id = service.create("one").getId();
        service.edit(id, "two");
        service.edit(id, "three");

        assertThat(service.history(id))
                .extracting(PhraseRevision::content)
                .containsExactly("one", "two", "three");
        assertThat(service.history(id))
                .extracting(PhraseRevision::type)
                .containsExactly(RevisionType.ADD, RevisionType.MOD, RevisionType.MOD);
    }

    @Test
    void revertsByAddingANewRevision() {
        UUID id = service.create("one").getId();
        service.edit(id, "two");
        long first = service.history(id).getFirst().number();

        assertThat(service.revert(id, first)).isPresent();

        assertThat(service.history(id))
                .extracting(PhraseRevision::content)
                .containsExactly("one", "two", "one");
    }

    @Test
    void ignoresEditWithTheSameContent() {
        UUID id = service.create("one").getId();
        service.edit(id, "one");

        assertThat(service.history(id)).hasSize(1);
    }

    @Test
    void refusesRevisionFromAnotherPhrase() {
        UUID id = service.create("mine").getId();
        UUID other = service.create("other").getId();
        long foreign = service.history(other).getFirst().number();

        assertThat(service.revert(id, foreign)).isEmpty();
        assertThat(service.history(id)).hasSize(1); 
    }
}