-- 005_create_barrels

CREATE TABLE barrels (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    winery_id UUID NOT NULL,
    lot_id UUID,
    code TEXT NOT NULL,
    capacity_liters INTEGER NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT NOW(),

    CONSTRAINT fk_barrels_winery
        FOREIGN KEY (winery_id)
        REFERENCES wineries(id)
        ON DELETE RESTRICT,

    CONSTRAINT fk_barrels_lot
        FOREIGN KEY (lot_id)
        REFERENCES lots(id)
        ON DELETE SET NULL,

    CONSTRAINT uq_barrels_winery_code
        UNIQUE (winery_id, code)
);
