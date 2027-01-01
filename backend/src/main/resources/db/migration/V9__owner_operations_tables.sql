CREATE TABLE leases (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    owner_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    property_title VARCHAR(200) NOT NULL,
    tenant_name VARCHAR(150) NOT NULL,
    tenant_email VARCHAR(255),
    tenant_phone VARCHAR(40),
    move_in_date DATE NOT NULL,
    lease_end_date DATE NOT NULL,
    monthly_rent NUMERIC(12, 2) NOT NULL DEFAULT 0,
    deposit_amount NUMERIC(12, 2) NOT NULL DEFAULT 0,
    status VARCHAR(30) NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'ENDED', 'RENEWAL_DUE')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE rent_payments (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    owner_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    lease_id BIGINT REFERENCES leases(id) ON DELETE SET NULL,
    tenant_name VARCHAR(150) NOT NULL,
    tenant_phone VARCHAR(40),
    property_title VARCHAR(200) NOT NULL,
    billing_month VARCHAR(20) NOT NULL,
    monthly_amount NUMERIC(12, 2) NOT NULL,
    paid BOOLEAN NOT NULL DEFAULT FALSE,
    paid_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE owner_notes (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    owner_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(200) NOT NULL,
    content TEXT,
    media_name VARCHAR(255),
    media_type VARCHAR(120),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_leases_owner_id ON leases(owner_id);
CREATE INDEX idx_rent_payments_owner_id ON rent_payments(owner_id);
CREATE INDEX idx_owner_notes_owner_id ON owner_notes(owner_id);
