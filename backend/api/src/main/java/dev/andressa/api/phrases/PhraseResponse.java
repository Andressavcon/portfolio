package dev.andressa.api.phrases;

import java.util.UUID;

public record PhraseResponse(
                              UUID id,
                              String content
) {
    static PhraseResponse from(Phrase phrase) {
        return new PhraseResponse(phrase.getId(), phrase.getContent());
    }
}