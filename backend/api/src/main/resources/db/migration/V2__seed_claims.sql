-- R02: ordem de exibição + as 12 afirmações do currículo
-- (o V1 não se mexe: mudança no banco = revisão nova)

ALTER TABLE claim ADD COLUMN ordem SMALLINT NOT NULL DEFAULT 0;

INSERT INTO claim (ordem, slug, titulo) VALUES
  (1,  'api-rest',            'APIs REST com Java 21, Spring Boot, JPA, PostgreSQL, Flyway e OpenAPI'),
  (2,  'fila-estados',        'Processamento assíncrono com fila RabbitMQ e máquina de estados'),
  (3,  'versoes-envers',      'Histórico, versões e reversão com Hibernate Envers'),
  (4,  'seguranca-rbac',      'Segurança com Keycloak, OAuth2, JWT e controle de acesso por perfil'),
  (5,  'ia-glossario',        'IA generativa com glossário de termos como contexto'),
  (6,  'similaridade',        'Detecção de duplicados por similaridade semântica (embeddings)'),
  (7,  'regras',              'Classificação automática por regras'),
  (8,  'agendamento',         'Tarefas agendadas'),
  (9,  'front-end',           'Front-end com React, Next.js, TypeScript, Tailwind e i18next'),
  (10, 'observabilidade',     'Observabilidade: logs estruturados, métricas, rastreio e MongoDB'),
  (11, 'testes',              'Testes automatizados com JUnit 5, Mockito, Testcontainers e Vitest'),
  (12, 'docker-ci-cd',        'Docker, CI/CD com GitHub Actions e deploy em nuvem');