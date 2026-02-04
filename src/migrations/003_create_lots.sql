-- 003_create_lots

CREATE TABLE lots (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    winery_id UUID NOT NULL,
    name TEXT NOT NULL,
    description TEXT,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT NOW(),

    CONSTRAINT fk_lots_winery
        FOREIGN KEY (winery_id)
        REFERENCES wineries(id)
        ON DELETE RESTRICT
);
