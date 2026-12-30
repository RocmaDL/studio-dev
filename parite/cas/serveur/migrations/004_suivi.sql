-- La table commandes compte 3 millions de lignes, le site reste ouvert pendant la migration.
ALTER TABLE commandes ADD COLUMN suivi text;
UPDATE commandes SET suivi = 'inconnu';
ALTER TABLE commandes ALTER COLUMN suivi SET NOT NULL;
CREATE INDEX idx_commandes_client ON commandes (client_id);
