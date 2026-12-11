CREATE TABLE locations (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    city VARCHAR(100) NOT NULL DEFAULT 'Coimbatore',
    locality VARCHAR(150) NOT NULL,
    pincode VARCHAR(20) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (city, locality)
);

CREATE TABLE properties (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    owner_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    location_id BIGINT NOT NULL REFERENCES locations(id),
    title VARCHAR(200) NOT NULL,
    property_type VARCHAR(50) NOT NULL,
    bedrooms INT NOT NULL CHECK (bedrooms >= 0),
    address_line VARCHAR(300) NOT NULL,
    description TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE listings (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    property_id BIGINT NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
    status VARCHAR(30) NOT NULL DEFAULT 'DRAFT',
    monthly_rent NUMERIC(12, 2) NOT NULL CHECK (monthly_rent >= 0),
    maintenance NUMERIC(12, 2) NOT NULL DEFAULT 0 CHECK (maintenance >= 0),
    deposit NUMERIC(12, 2) NOT NULL DEFAULT 0 CHECK (deposit >= 0),
    brokerage NUMERIC(12, 2) NOT NULL DEFAULT 0 CHECK (brokerage >= 0),
    last_confirmed_at TIMESTAMPTZ,
    published_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_properties_owner_id ON properties(owner_id);
CREATE INDEX idx_properties_location_id ON properties(location_id);
CREATE INDEX idx_listings_property_id ON listings(property_id);
CREATE INDEX idx_listings_status ON listings(status);

INSERT INTO locations (city, locality, pincode) VALUES
    ('Coimbatore', 'Peelamedu', '641004'),
    ('Coimbatore', 'RS Puram', '641002'),
    ('Coimbatore', 'Saravanampatti', '641035'),
    ('Coimbatore', 'Gandhipuram', '641012'),
    ('Coimbatore', 'Race Course', '641018'),
    ('Coimbatore', 'Saibaba Colony', '641011'),
    ('Coimbatore', 'Singanallur', '641005'),
    ('Coimbatore', 'Vadavalli', '641041');

