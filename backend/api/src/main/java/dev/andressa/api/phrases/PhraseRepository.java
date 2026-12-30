package dev.andressa.api.phrases;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;

import java.time.Instant;
import java.util.UUID;

public interface PhraseRepository extends JpaRepository<Phrase, UUID> {

    @Modifying
    @Query(value = """
            DELETE FROM phrase_aud
            WHERE id IN (SELECT id FROM phrase WHERE created_at < :cutoff)
            """, nativeQuery = true)
    void deleteHistoryCreatedBefore(Instant cutoff);

    @Modifying
    @Query("delete from Phrase p where p.createdAt < :cutoff")
    int deleteCreatedBefore(Instant cutoff);

    @Modifying
    @Query(value = """
            DELETE FROM revision r
            WHERE NOT EXISTS (SELECT 1 FROM phrase_aud a WHERE a.rev = r.id)
            """, nativeQuery = true)
    void deleteOrphanRevisions();
}