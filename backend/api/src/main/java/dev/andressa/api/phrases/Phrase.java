package dev.andressa.api.phrases;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.persistence.Version;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.hibernate.envers.Audited;
import org.hibernate.envers.NotAudited;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "phrase")
@Audited
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class Phrase {

    public static final int MAX_LENGTH = 200;

    @Id
    private UUID id;

    @Column(nullable = false, length = MAX_LENGTH)
    private String content;

    @NotAudited
    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Version
    private Long version;

    public Phrase(String content) {
        this.id = UUID.randomUUID();
        this.content = content;
        this.createdAt = Instant.now();
    }

    public void edit(String content) {
        this.content = content;
    }
}