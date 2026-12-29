# ADR 0004 — Listener da fila dentro da API

- **Status:** aceito
- **Data:** 2026-12-29
- **Substitui em parte:** ADR 0001 (o worker separado)

## Contexto

O ADR 0001 previa um worker separado para consumir a fila. A hospedagem
gratuita escolhida no ADR 0002 tem 1 GB de memória, e um worker em Java
seria uma segunda JVM na mesma máquina.

## Decisão

Consumir a fila dentro da própria API (`JobListener`, no pacote `jobs`).
O RabbitMQ continua entre quem cria o job e quem processa.

## Alternativas consideradas

- **Worker separado na mesma VM:** isola as falhas, mas não há folga de memória.
- **Segunda VM ou servidor pago:** resolve, mas foge do custo zero.
- **Processar sem fila (`@Async`):** mais simples, mas um job em andamento
  se perderia com a queda da API, e não haveria retry nem dead letter.

## Consequências

- ✅ Um só deploy e uma só JVM.
- ✅ Com a API fora do ar, as mensagens esperam na fila.
- ⚠️ API e processamento dividem memória e CPU, e caem juntos.
- ⚠️ Se a API cair durante um job, ele fica em `PROCESSING` até a limpeza
  de 7 dias: a máquina de estados recusa a reentrega.
- 🔁 Reavaliar se os jobs ficarem pesados ou se houver mais memória.