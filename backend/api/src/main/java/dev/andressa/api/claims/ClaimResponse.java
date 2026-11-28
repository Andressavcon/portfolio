package dev.andressa.api.claims;

public record ClaimResponse(
        String slug,
        String titulo,
        Short ordem)
{
    static ClaimResponse from(Claim claim) {
        return new ClaimResponse(
                claim.getSlug(),
                claim.getTitulo(),
                claim.getOrdem()
        );
    }
}