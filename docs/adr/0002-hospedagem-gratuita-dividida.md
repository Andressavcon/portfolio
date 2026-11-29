# ADR 0002 — Hospedagem gratuita dividida em serviços

- **Status:** aceito
- **Data:** 2026-11-29

## Contexto

O projeto precisa ficar no ar 24 horas por dia, com custo zero, e incluir:
front-end Next.js, API Spring Boot (Java 21), PostgreSQL e, em fases
seguintes, RabbitMQ e MongoDB.

A primeira opção avaliada (uma única VM grande no plano gratuito da Oracle
Cloud) não pôde ser usada: o cadastro para o Brasil exigia CNPJ.
Serviços gratuitos que "dormem" quando ficam sem acesso foram descartados
para a API, porque a primeira visita levaria muito tempo para responder.

## Decisão

Dividir a hospedagem em serviços gratuitos, cada um no que faz melhor:

| Parte | Serviço | Motivo |
|---|---|---|
| Front-end | Vercel (Hobby) | Feita para Next.js; deploy a cada push, HTTPS e CDN |
| API | Google Cloud — VM e2-micro (Free Tier), us-east1 | Sempre ligada; controle de JVM, Docker e rede |
| PostgreSQL | Neon (plano gratuito) | Gerenciado, com pgvector para as fases de IA |
| Fila (futuro) | CloudAMQP (gratuito) | RabbitMQ gerenciado |
| Eventos (futuro) | MongoDB Atlas (M0) | MongoDB gerenciado |

Na VM, a API roda em Docker, atrás do Caddy (proxy reverso com HTTPS
automático). O deploy é feito pelo GitHub Actions: testes, imagem no GHCR
e atualização da VM por SSH.

## Alternativas consideradas

- **VM grande única (Oracle Cloud):** tudo num lugar só e com mais memória,
  mas bloqueada pelo cadastro.
- **VPS paga:** simples e previsível, mas foge do objetivo de custo zero.
- **Plataformas gratuitas que hibernam:** fáceis de usar, mas com
  "partida a frio" lenta para a API Java.

## Consequências

- ✅ Custo zero, com alerta de orçamento configurado no Google Cloud.
- ✅ Cada parte usa uma plataforma adequada; o front ganha CDN e previews.
- ⚠️ A VM tem 1 GB de RAM: JVM ajustada (heap de 256 MB), swap de 2 GB e
  limite de memória por container. Serviços pesados (ex.: Keycloak) precisarão
  ser reavaliados.
- ⚠️ Front e API em domínios diferentes exigem CORS e HTTPS nos dois lados.
- ⚠️ O Neon desliga o banco após alguns minutos sem uso: o pool de conexões
  foi configurado para não manter conexões abertas, e a primeira consulta
  depois de uma pausa pode demorar um pouco mais.
- ⚠️ Dependência dos limites dos planos gratuitos: precisam ser acompanhados.