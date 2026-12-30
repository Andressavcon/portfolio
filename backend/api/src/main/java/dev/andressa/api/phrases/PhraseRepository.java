package dev.andressa.api.phrases;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.UUID;

public interface PhraseRepository extends JpaRepository<Phrase, UUID> {}