CREATE TABLE job (
                     id              UUID         PRIMARY KEY,
                     status          VARCHAR(20)  NOT NULL,
                     attempts        INT          NOT NULL DEFAULT 0,
                     fail_on_purpose BOOLEAN      NOT NULL DEFAULT FALSE,
                     last_error      VARCHAR(300),
                     created_at      TIMESTAMPTZ  NOT NULL,
                     updated_at      TIMESTAMPTZ  NOT NULL,
                     version         BIGINT       NOT NULL DEFAULT 0,
                     CONSTRAINT job_status_check CHECK (status IN ('PENDING','PROCESSING','DONE','FAILED','RETRYING','DEAD_LETTER'))
);

CREATE INDEX job_status_idx ON job (status);