CREATE TABLE quotations (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    booking_id BIGINT NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
    version_number INT NOT NULL DEFAULT 1,
    inspection_charge NUMERIC(12, 2) NOT NULL DEFAULT 0 CHECK (inspection_charge >= 0),
    labour_charge NUMERIC(12, 2) NOT NULL DEFAULT 0 CHECK (labour_charge >= 0),
    materials_charge NUMERIC(12, 2) NOT NULL DEFAULT 0 CHECK (materials_charge >= 0),
    taxes NUMERIC(12, 2) NOT NULL DEFAULT 0 CHECK (taxes >= 0),
    total_amount NUMERIC(12, 2) NOT NULL CHECK (total_amount >= 0),
    work_description TEXT NOT NULL,
    valid_until DATE,
    status VARCHAR(30) NOT NULL DEFAULT 'PENDING',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE jobs (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    booking_id BIGINT NOT NULL UNIQUE REFERENCES bookings(id) ON DELETE CASCADE,
    quotation_id BIGINT NOT NULL UNIQUE REFERENCES quotations(id),
    status VARCHAR(30) NOT NULL DEFAULT 'SCHEDULED',
    notes TEXT,
    completed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE job_status_history (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    job_id BIGINT NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
    from_status VARCHAR(30),
    to_status VARCHAR(30) NOT NULL,
    changed_by BIGINT NOT NULL REFERENCES users(id),
    note TEXT,
    changed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_quotations_booking_id ON quotations(booking_id);
CREATE INDEX idx_jobs_booking_id ON jobs(booking_id);
CREATE INDEX idx_job_status_history_job_id ON job_status_history(job_id);

