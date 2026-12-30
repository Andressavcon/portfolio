package dev.andressa.api.phrases;

import jakarta.persistence.EntityManager;
import lombok.RequiredArgsConstructor;
import org.hibernate.envers.AuditReaderFactory;
import org.hibernate.envers.RevisionType;
import org.hibernate.envers.query.AuditEntity;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class PhraseService {

    private final PhraseRepository repository;
    private final EntityManager entityManager;

    @Transactional
    public Phrase create(String content) {
        return repository.save(new Phrase(content));
    }

    @Transactional
    public Optional<Phrase> edit(UUID id, String content) {
        return repository.findById(id).map(phrase -> {
            phrase.edit(content);
            return phrase;
        });
    }

    @Transactional(readOnly = true)
    public List<PhraseRevision> history(UUID id) {
        @SuppressWarnings("unchecked")
        List<Object[]> rows = AuditReaderFactory.get(entityManager)
                .createQuery()
                .forRevisionsOfEntity(Phrase.class, false, true)
                .add(AuditEntity.id().eq(id))
                .addOrder(AuditEntity.revisionNumber().asc())
                .getResultList();
        return rows.stream().map(this::toRevision).toList();
    }

    @Transactional
    public Optional<Phrase> revert(UUID id, long number) {
        return history(id).stream()
                .filter(revision -> revision.number() == number)
                .findFirst()
                .flatMap(revision -> edit(id, revision.content()));
    }

    private PhraseRevision toRevision(Object[] row) {
        Phrase phrase = (Phrase) row[0];
        Revision revision = (Revision) row[1];
        RevisionType type = (RevisionType) row[2];
        return new PhraseRevision(
                revision.getId(), type, phrase.getContent(), revision.getCreatedAt());
    }
}