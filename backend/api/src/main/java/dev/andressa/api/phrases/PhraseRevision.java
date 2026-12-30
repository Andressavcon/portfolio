package dev.andressa.api.phrases;

import org.hibernate.envers.RevisionType;

import java.time.Instant;

public record PhraseRevision(
                              long number,
                              RevisionType type,
                              String content,
                              Instant createdAt
) {}