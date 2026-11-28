package dev.andressa.api.ratelimit;

import com.github.benmanes.caffeine.cache.Cache;
import com.github.benmanes.caffeine.cache.Caffeine;
import io.github.bucket4j.Bucket;
import io.github.bucket4j.ConsumptionProbe;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;
import java.io.IOException;
import java.time.Duration;
import java.util.concurrent.TimeUnit;

@Component
public class RateLimitFilter extends OncePerRequestFilter {

    private final Cache<String, Bucket> baldes = Caffeine.newBuilder()
            .expireAfterAccess(Duration.ofMinutes(10))
            .maximumSize(10_000)
            .build();

    private final int capacidade;
    private final Duration periodo;

    public RateLimitFilter(@Value("${prova.rate-limit.capacidade:60}") int capacidade,
                           @Value("${prova.rate-limit.periodo:1m}") Duration periodo) {
        this.capacidade = capacidade;
        this.periodo = periodo;
    }

    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) {
        return !request.getRequestURI().startsWith("/api/");
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response,
                                    FilterChain chain) throws ServletException, IOException {
        Bucket balde = baldes.get(request.getRemoteAddr(), ip -> novoBalde());
        ConsumptionProbe tentativa = balde.tryConsumeAndReturnRemaining(1);

        if (tentativa.isConsumed()) {
            response.setHeader("X-RateLimit-Remaining", String.valueOf(tentativa.getRemainingTokens()));
            chain.doFilter(request, response);
            return;
        }

        long segundos = Math.max(1, TimeUnit.NANOSECONDS.toSeconds(tentativa.getNanosToWaitForRefill()));
        response.setStatus(HttpStatus.TOO_MANY_REQUESTS.value());
        response.setHeader("Retry-After", String.valueOf(segundos));
        response.setContentType(MediaType.APPLICATION_JSON_VALUE);
        response.setCharacterEncoding("UTF-8");
        response.getWriter().write("{\"erro\":\"Muitas requisições. Tente de novo em " + segundos + " s.\"}");
    }

    private Bucket novoBalde() {
        return Bucket.builder()
                .addLimit(limite -> limite.capacity(capacidade).refillGreedy(capacidade, periodo))
                .build();
    }
}