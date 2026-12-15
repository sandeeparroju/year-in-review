CREATE TABLE IF NOT EXISTS memories (
  id         BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name       VARCHAR(30)  NOT NULL DEFAULT '',
  body       VARCHAR(160) NOT NULL CHECK (char_length(btrim(body)) > 0),
  created_at TIMESTAMPTZ  NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_memories_created_at ON memories (created_at DESC);

CREATE TABLE IF NOT EXISTS reactions (
  moment SMALLINT    NOT NULL CHECK (moment BETWEEN 0 AND 30),
  emoji  VARCHAR(8)  NOT NULL,
  n      INTEGER     NOT NULL DEFAULT 0 CHECK (n >= 0),
  PRIMARY KEY (moment, emoji)
);
