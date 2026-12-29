# ADR 0001 — Monolito modular com um worker separado

- **Status:** Aceito, substituído em parte pelo [ADR 0004](0004-listener-dentro-da-api.md)
- **Data:** 28/11/2026

## Contexto

O PROVA. é um portfólio em que o visitante testa ao vivo cada habilidade do currículo.
O back-end precisa demonstrar API REST, banco relacional, processamento assíncrono
com fila, histórico de versões, segurança e integração com IA.

Restrições:
- uma única pessoa desenvolvendo, em poucas sessões por semana;
- hospedagem gratuita (uma VM na Oracle Cloud com Docker Compose);
- o código precisa ser fácil de ler por quem visita o repositório.

## Decisão

Usar um **monolito modular** (`backend/api`), organizado por funcionalidade
(`claims`, `jobs`, `versioning`, `security`...), e **um worker separado**
para processar os jobs da fila.

- A API recebe as requisições e publica os jobs no RabbitMQ.
- O worker consome a fila, processa e atualiza o estado do job.
- Um único PostgreSQL para os dados; MongoDB para os eventos/logs de execução.

## Alternativas consideradas

- **Microsserviços:** rejeitado. Traria complexidade de rede, deploy,
  observabilidade e consistência de dados sem ganho real para o tamanho do problema.
- **Monolito sem worker (tudo síncrono):** rejeitado. Jobs demorados prenderiam
  as requisições da API, e o projeto não demonstraria mensageria de verdade.

## Consequências

**Positivas**
- Um repositório, um deploy principal e transações locais simples.
- O worker pode escalar ou falhar sem derrubar a API.
- Mensageria real (fila, retry, DLQ) demonstrada de forma isolada.

**Negativas**
- Exige disciplina para manter as fronteiras entre os pacotes.
- Se um módulo crescer muito, extraí-lo como serviço vai exigir trabalho.