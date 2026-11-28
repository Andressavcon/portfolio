# PROVA. — Não acredite no meu currículo. Teste.

[![CI](https://github.com/Andressavcon/portfolio/actions/workflows/ci.yml/badge.svg)](https://github.com/Andressavcon/portfolio/actions/workflows/ci.yml)

Portfólio de Andressa Vargas Conrado: cada habilidade do currículo tem um experimento rodando ao vivo.

🚧 Em construção.

## Estrutura

- `frontend/` — Next.js + TypeScript + Tailwind
- `backend/` — Java 21 + Spring Boot 4 (API REST, JPA, Flyway, Swagger)
- `infra/` — Docker Compose (PostgreSQL, RabbitMQ, MongoDB)
- `docs/adr/` — registros de decisões de arquitetura

## Como rodar localmente

```bash
docker compose -f infra/docker-compose.dev.yml up -d
cd backend/api && ./mvnw spring-boot:run
```

- API: http://localhost:8080/api/claims
- Swagger: http://localhost:8080/swagger-ui.html
- Health: http://localhost:8080/actuator/health
