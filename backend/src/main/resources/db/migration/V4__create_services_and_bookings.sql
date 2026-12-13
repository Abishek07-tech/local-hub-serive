CREATE TABLE service_categories (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    description TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE services (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    category_id BIGINT NOT NULL REFERENCES service_categories(id) ON DELETE CASCADE,
    name VARCHAR(150) NOT NULL,
    description TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (category_id, name)
);

CREATE TABLE professional_profiles (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id BIGINT NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    business_name VARCHAR(200),
    bio TEXT,
    experience_years INT NOT NULL DEFAULT 0 CHECK (experience_years >= 0),
    is_business BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE professional_services (
    professional_id BIGINT NOT NULL REFERENCES professional_profiles(id) ON DELETE CASCADE,
    service_id BIGINT NOT NULL REFERENCES services(id) ON DELETE CASCADE,
    PRIMARY KEY (professional_id, service_id)
);

CREATE TABLE service_areas (
    professional_id BIGINT NOT NULL REFERENCES professional_profiles(id) ON DELETE CASCADE,
    location_id BIGINT NOT NULL REFERENCES locations(id) ON DELETE CASCADE,
    PRIMARY KEY (professional_id, location_id)
);

CREATE TABLE professional_availability (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    professional_id BIGINT NOT NULL REFERENCES professional_profiles(id) ON DELETE CASCADE,
    day_of_week VARCHAR(20) NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    is_available BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE bookings (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    customer_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    professional_id BIGINT NOT NULL REFERENCES professional_profiles(id) ON DELETE CASCADE,
    service_id BIGINT NOT NULL REFERENCES services(id),
    location_id BIGINT NOT NULL REFERENCES locations(id),
    scheduled_at TIMESTAMPTZ NOT NULL,
    problem_description TEXT NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'REQUESTED',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_bookings_customer_id ON bookings(customer_id);
CREATE INDEX idx_bookings_professional_id ON bookings(professional_id);

INSERT INTO service_categories (name, description) VALUES
    ('Electrical', 'Wiring, switches, MCBs, fans, and lighting'),
    ('Plumbing', 'Leak repairs, taps, pipes, and bathroom fittings'),
    ('Carpentry', 'Furniture repair, doors, locks, and woodwork'),
    ('AC & Appliance Repair', 'AC servicing, fridge, and washing machine repair'),
    ('Cleaning', 'Deep home cleaning and kitchen/bathroom sanitization'),
    ('Painting', 'Interior and exterior wall painting');

INSERT INTO services (category_id, name, description) VALUES
    (1, 'Electrical Wiring & Repair', 'Switchboard, fan, and circuit troubleshooting'),
    (2, 'Plumbing Leak & Pipe Repair', 'Tap replacement, pipe leaks, and drainage'),
    (3, 'Door & Furniture Carpentry', 'Hinges, locks, and wooden furniture repair'),
    (4, 'AC Service & Gas Refill', 'Split/window AC cleaning and cooling check'),
    (5, 'Full Home Deep Cleaning', 'Complete room, kitchen, and bath cleaning'),
    (6, 'Interior Wall Painting', 'Putty, primer, and emulsion painting');

