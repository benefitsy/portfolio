-- Schéma PostgreSQL du portfolio (idempotent : peut être rejoué sans risque).

CREATE TABLE IF NOT EXISTS admin (
  id            INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  username      VARCHAR(50)  NOT NULL UNIQUE,
  password_hash VARCHAR(100) NOT NULL,
  email         VARCHAR(150) NOT NULL UNIQUE,
  full_name     VARCHAR(150),
  enabled       BOOLEAN      NOT NULL DEFAULT TRUE,
  created_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- Une seule ligne autorisée (singleton) : le profil du développeur.
CREATE TABLE IF NOT EXISTS profile (
  id            INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  singleton     BOOLEAN      NOT NULL DEFAULT TRUE UNIQUE CHECK (singleton),
  full_name     VARCHAR(150) NOT NULL,
  title         VARCHAR(150) NOT NULL,
  quote         VARCHAR(500),
  bio           TEXT,
  address       VARCHAR(255),
  phone         VARCHAR(30),
  email         VARCHAR(150) NOT NULL,
  github_url    VARCHAR(255),
  linkedin_url  VARCHAR(255),
  photo_path    VARCHAR(255),
  cv_path       VARCHAR(255),
  created_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS skill (
  id            INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name          VARCHAR(100) NOT NULL,
  category      VARCHAR(20)  NOT NULL CHECK (category IN ('FRONTEND','BACKEND','DATABASE','TOOLS')),
  level         INTEGER      NOT NULL CHECK (level BETWEEN 0 AND 100),
  display_order INTEGER      NOT NULL DEFAULT 0,
  created_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS experience (
  id            INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  role          VARCHAR(150) NOT NULL,
  company       VARCHAR(200) NOT NULL,
  start_date    DATE,
  end_date      DATE,
  description   TEXT,
  tags          VARCHAR(500),
  display_order INTEGER      NOT NULL DEFAULT 0,
  created_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS education (
  id            INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  period        VARCHAR(50)  NOT NULL,
  title         VARCHAR(200) NOT NULL,
  school        VARCHAR(200) NOT NULL,
  display_order INTEGER      NOT NULL DEFAULT 0,
  created_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS project (
  id            INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  title         VARCHAR(150) NOT NULL,
  subtitle      VARCHAR(200),
  description   TEXT,
  stack         VARCHAR(500),
  features      TEXT,
  github_url    VARCHAR(255),
  demo_url      VARCHAR(255),
  display_order INTEGER      NOT NULL DEFAULT 0,
  created_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS project_image (
  id            INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  project_id    INTEGER      NOT NULL REFERENCES project(id) ON DELETE CASCADE,
  image_path    VARCHAR(255) NOT NULL,
  display_order INTEGER      NOT NULL DEFAULT 0,
  created_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS message (
  id            INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  nom           VARCHAR(150) NOT NULL,
  email         VARCHAR(150) NOT NULL,
  sujet         VARCHAR(200) NOT NULL,
  message       TEXT         NOT NULL,
  lu            BOOLEAN      NOT NULL DEFAULT FALSE,
  created_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_skill_category        ON skill(category);
CREATE INDEX IF NOT EXISTS idx_project_image_project ON project_image(project_id);
CREATE INDEX IF NOT EXISTS idx_message_lu            ON message(lu);
CREATE INDEX IF NOT EXISTS idx_message_created_at    ON message(created_at DESC);
