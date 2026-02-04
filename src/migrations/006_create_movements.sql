-- 006_create_movements.sql
-- Historial inmutable de movimientos de barricas

CREATE TABLE movements (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    barrel_id UUID NOT NULL,
    lot_id UUID NOT NULL,
    winery_id UUID NOT NULL,
    action_id UUID NOT NULL,
    user_id UUID NOT NULL,

    scanned_at TIMESTAMP WITHOUT TIME ZONE NOT NULL,
    batch_id UUID NULL,

    source TEXT NOT NULL,
    notes TEXT NULL,

    created_at TIMESTAMP WITHOUT TIME ZONE NOT NULL DEFAULT now()
);

-- Foreign Keys (integridad histórica)
ALTER TABLE movements
ADD CONSTRAINT fk_movements_barrel
FOREIGN KEY (barrel_id)
REFERENCES barrels(id)
ON DELETE RESTRICT;

ALTER TABLE movements
ADD CONSTRAINT fk_movements_lot
FOREIGN KEY (lot_id)
REFERENCES lots(id)
ON DELETE RESTRICT;

ALTER TABLE movements
ADD CONSTRAINT fk_movements_winery
FOREIGN KEY (winery_id)
REFERENCES wineries(id)
ON DELETE RESTRICT;

ALTER TABLE movements
ADD CONSTRAINT fk_movements_action
FOREIGN KEY (action_id)
REFERENCES actions(id)
ON DELETE RESTRICT;

ALTER TABLE movements
ADD CONSTRAINT fk_movements_user
FOREIGN KEY (user_id)
REFERENCES users(id)
ON DELETE RESTRICT;

-- Source válido
ALTER TABLE movements
ADD CONSTRAINT chk_movements_source
CHECK (source IN ('single_scan', 'batch_scan'));

-- Inmutabilidad: NO UPDATE
CREATE OR REPLACE FUNCTION prevent_movements_update()
RETURNS trigger AS $$
BEGIN
    RAISE EXCEPTION 'movements are immutable: UPDATE is not allowed';
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_prevent_movements_update
BEFORE UPDATE ON movements
FOR EACH ROW
EXECUTE FUNCTION prevent_movements_update();

-- Inmutabilidad: NO DELETE
CREATE OR REPLACE FUNCTION prevent_movements_delete()
RETURNS trigger AS $$
BEGIN
    RAISE EXCEPTION 'movements are immutable: DELETE is not allowed';
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_prevent_movements_delete
BEFORE DELETE ON movements
FOR EACH ROW
EXECUTE FUNCTION prevent_movements_delete();

-- Índices necesarios
CREATE INDEX idx_movements_barrel_id ON movements(barrel_id);
CREATE INDEX idx_movements_lot_id ON movements(lot_id);
CREATE INDEX idx_movements_winery_id ON movements(winery_id);
CREATE INDEX idx_movements_action_id ON movements(action_id);
CREATE INDEX idx_movements_batch_id ON movements(batch_id);
CREATE INDEX idx_movements_scanned_at ON movements(scanned_at);
