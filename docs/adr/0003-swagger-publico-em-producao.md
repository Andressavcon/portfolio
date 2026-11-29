# ADR 0003 — Swagger UI público em produção

- **Status:** aceito
- **Data:** 2026-11-29

## Contexto

A documentação interativa da API (springdoc-openapi / Swagger UI) costuma
ser desligada ou protegida em produção, para não expor o mapa da aplicação.
O próprio springdoc emite avisos sugerindo isso.

Este projeto, porém, existe para ser testado por quem o visita
("Não acredite no meu currículo. Teste."). Mostrar e permitir chamar os
endpoints faz parte da proposta.

## Decisão

Manter o Swagger UI (`/swagger-ui.html`) e a especificação (`/v3/api-docs`)
públicos em produção, de forma consciente.

Controles que tornam isso aceitável:

- Endpoints públicos são de leitura ou de demonstração controlada.
- Rate limit por IP em `/api/**` (60 requisições por minuto).
- Actuator expõe apenas `health` e `info`.
- Endpoints sensíveis ficarão atrás de autenticação JWT e perfis de acesso,
  com o botão "Authorize" do Swagger usando um usuário de demonstração.

## Alternativas consideradas

- **Desligar em produção:** padrão em muitas empresas, mas esconderia
  justamente a parte que o visitante técnico quer testar.
- **Proteger com login:** mais seguro, mas cria uma barreira para quem
  só quer explorar a API.
- **Documentação dentro do próprio site** (lendo `/v3/api-docs`):
  possível evolução futura.

## Consequências

- ✅ Qualquer pessoa pode explorar e testar a API em segundos.
- ✅ Com a autenticação, o Swagger também vai demonstrar o controle de acesso
  (respostas 401/403 por perfil).
- ⚠️ A estrutura da API fica visível: nenhum endpoint pode depender de
  "ninguém saber que ele existe" (segurança por obscuridade).
- ⚠️ Em um contexto corporativo, a decisão provavelmente seria outra.