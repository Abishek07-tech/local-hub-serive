CREATE TABLE rental_cost_versions (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    listing_id BIGINT NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
    version_number INT NOT NULL,
    monthly_rent NUMERIC(12, 2) NOT NULL CHECK (monthly_rent >= 0),
    maintenance NUMERIC(12, 2) NOT NULL DEFAULT 0 CHECK (maintenance >= 0),
    deposit NUMERIC(12, 2) NOT NULL DEFAULT 0 CHECK (deposit >= 0),
    brokerage NUMERIC(12, 2) NOT NULL DEFAULT 0 CHECK (brokerage >= 0),
    is_current BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (listing_id, version_number)
);

CREATE TABLE rental_cost_items (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    cost_version_id BIGINT NOT NULL REFERENCES rental_cost_versions(id) ON DELETE CASCADE,
    label VARCHAR(120) NOT NULL,
    amount NUMERIC(12, 2) NOT NULL CHECK (amount >= 0),
    frequency VARCHAR(20) NOT NULL CHECK (frequency IN ('MONTHLY', 'ONE_TIME')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE enquiries (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    listing_id BIGINT NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
    customer_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    message TEXT NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'PENDING',
    owner_reply TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE enquiry_cost_snapshots (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    enquiry_id BIGINT NOT NULL UNIQUE REFERENCES enquiries(id) ON DELETE CASCADE,
    cost_version_id BIGINT REFERENCES rental_cost_versions(id) ON DELETE SET NULL,
    monthly_rent NUMERIC(12, 2) NOT NULL,
    maintenance NUMERIC(12, 2) NOT NULL,
    deposit NUMERIC(12, 2) NOT NULL,
    brokerage NUMERIC(12, 2) NOT NULL,
    custom_items_json TEXT,
    estimated_monthly_cost NUMERIC(12, 2) NOT NULL,
    initial_payment NUMERIC(12, 2) NOT NULL,
    captured_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_rental_cost_versions_listing_id ON rental_cost_versions(listing_id);
CREATE INDEX idx_enquiries_listing_id ON enquiries(listing_id);
CREATE INDEX idx_enquiries_customer_id ON enquiries(customer_id);

