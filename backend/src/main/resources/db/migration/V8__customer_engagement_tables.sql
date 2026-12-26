CREATE TABLE shortlists (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    listing_id BIGINT NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (user_id, listing_id)
);

CREATE TABLE property_visits (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    listing_id BIGINT NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
    customer_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    visit_type VARCHAR(20) NOT NULL CHECK (visit_type IN ('PHYSICAL', 'VIDEO')),
    visit_date DATE NOT NULL,
    time_slot VARCHAR(40) NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'CONFIRMED', 'CANCELLED', 'COMPLETED')),
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE saved_alerts (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    locality VARCHAR(120),
    purpose VARCHAR(20),
    bedrooms INT,
    furnishing VARCHAR(40),
    max_rent NUMERIC(12, 2),
    tenant_type VARCHAR(40),
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE move_in_checklists (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    item_key VARCHAR(60) NOT NULL,
    is_completed BOOLEAN NOT NULL DEFAULT FALSE,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (user_id, item_key)
);

CREATE INDEX idx_shortlists_user_id ON shortlists(user_id);
CREATE INDEX idx_property_visits_customer_id ON property_visits(customer_id);
CREATE INDEX idx_property_visits_listing_id ON property_visits(listing_id);
CREATE INDEX idx_saved_alerts_user_id ON saved_alerts(user_id);
CREATE INDEX idx_move_in_checklists_user_id ON move_in_checklists(user_id);

