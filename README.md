# PROVA. — Não acredite no meu currículo. Teste.

[![CI](https://github.com/Andressavcon/portfolio/actions/workflows/ci.yml/badge.svg)](https://github.com/Andressavcon/portfolio/actions/workflows/ci.yml)

Portfólio interativo de **Andressa Vargas Conrado**, desenvolvedora full stack Java + React.
Em vez de só listar tecnologias, cada linha do currículo vira um **experimento que roda de verdade**
no back-end e pode ser testado por quem visita.

🌐 **Site:** https://andressavcon.vercel.app
📘 **API (Swagger):** em breve em `https://api.andressavcon.com.br/swagger-ui.html`

> 🚧 Em construção, em público. Acompanhe pelos commits e pelas decisões em `docs/adr`.

## Arquitetura

```
Navegador ──► Vercel (Next.js)
    │
    └──► api.andressavcon.com.br ──► Caddy (HTTPS) ──► API Spring Boot ──► PostgreSQL (Neon)
                                     └──────── VM Google Cloud (Docker) ────────┘
```

- **Front-end:** Next.js 16, React, TypeScript, Tailwind CSS v4 — hospedado na Vercel.
- **Back-end:** Java 21, Spring Boot 4, Spring Data JPA, Flyway, springdoc-openapi (Swagger), Actuator.
- **Banco:** PostgreSQL gerenciado (Neon).
- **Infra:** Docker multi-stage, Docker Compose, Caddy (proxy reverso com HTTPS automático), VM e2-micro no Google Cloud.
- **CI/CD:** GitHub Actions — testes, build da imagem no GHCR e deploy automático na VM por SSH, com health check.
- **Segurança e qualidade:** rate limit por IP (Bucket4j), CORS restrito, Dependabot, CodeQL, permissões mínimas no pipeline.

## Decisões de arquitetura (ADRs)

| ADR | Decisão |
|---|---|
| [0001](docs/adr/0001-monolito-modular-com-worker.md) | Monolito modular com worker |
| [0002](docs/adr/0002-hospedagem-gratuita-dividida.md) | Hospedagem gratuita dividida em serviços |
| [0003](docs/adr/0003-swagger-publico-em-producao.md) | Swagger UI público em produção |
| [0004](docs/adr/0004-listener-dentro-da-api.md) | Listener da fila dentro da API |

## Testes

- **Back-end:** JUnit 5, Mockito e MockMvc (`./mvnw verify`).
- **Front-end:** Vitest + React Testing Library (`npm test`).
- Todos rodam no CI a cada push.

## Estrutura

```
backend/api   API Spring Boot (Java 21)
frontend      Site Next.js
infra         Docker Compose (dev e produção) e Caddyfile
docs/adr      Registros de decisões de arquitetura
```

## Como rodar localmente

Pré-requisitos: Docker, Java 21 e Node 22.

```bash
# 1. Banco, fila e Mongo de desenvolvimento
docker compose -f infra/docker-compose.dev.yml up -d

# 2. API (http://localhost:8080 — Swagger em /swagger-ui.html)
cd backend/api
./mvnw spring-boot:run

# 3. Site (http://localhost:3000)
cd frontend
echo "NEXT_PUBLIC_API_URL=http://localhost:8080" > .env.local
npm install
npm run dev
```

## Roteiro

- [x] Fundação: repositório, back, banco, CI
- [x] No ar: VM, deploy automático, rate limit, front na Vercel
- [ ] Domínio próprio com HTTPS
- [ ] Esqueleto público: idiomas, perfis de visitante, cartões das afirmações
- [ ] 🩻 Raio-X: do botão à linha no banco, com LGPD
- [ ] Fila com RabbitMQ e máquina de estados
- [ ] Histórico de versões (Envers) e controle de acesso (JWT + perfis)