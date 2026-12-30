package dev.andressa.api.phrases;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record PhraseRequest( @NotBlank
                             @Size(max = Phrase.MAX_LENGTH)
                             String content ) {}