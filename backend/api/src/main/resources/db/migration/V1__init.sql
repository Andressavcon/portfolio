-- R01: primeira versão do banco do PROVA.
-- Cada "afirmação" do currículo que o visitante pode testar
CREATE TABLE claim (
    id         BIGSERIAL    PRIMARY KEY,
    slug       VARCHAR(60)  NOT NULL UNIQUE,  -- ex.: "fila-maquina-estados"
    titulo     VARCHAR(200) NOT NULL,
    criado_em  TIMESTAMP    NOT NULL DEFAULT now()
);