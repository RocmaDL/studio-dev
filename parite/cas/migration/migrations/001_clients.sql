CREATE TABLE clients (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  nom text NOT NULL,
  tel varchar(20),
  cree_le timestamptz NOT NULL DEFAULT now()
);
