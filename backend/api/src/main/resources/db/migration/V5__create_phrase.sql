CREATE TABLE phrase (
                        id         UUID         PRIMARY KEY,
                        content    VARCHAR(200) NOT NULL,
                        created_at TIMESTAMPTZ  NOT NULL,
                        version    BIGINT       NOT NULL
);

CREATE TABLE revision (
                          id         BIGSERIAL    PRIMARY KEY,
                          created_at TIMESTAMPTZ  NOT NULL
);

CREATE TABLE phrase_aud (
                            id         UUID         NOT NULL,
                            rev        BIGINT       NOT NULL REFERENCES revision (id),
                            revtype    SMALLINT,
                            content    VARCHAR(200),
                            PRIMARY KEY (id, rev)
);

CREATE INDEX phrase_aud_rev_idx ON phrase_aud (rev);