# Initial Entity Relationship Diagram (Phase 2: Auth & User Management)

This diagram documents the initial database schema applied by `V1__create_initial_schema.sql`.

```mermaid
erDiagram
    users {
        BIGINT id PK "GENERATED ALWAYS AS IDENTITY"
        VARCHAR(255) email UK "NOT NULL"
        VARCHAR(255) password_hash "NOT NULL (BCrypt)"
        VARCHAR(150) full_name "NOT NULL"
        VARCHAR(30) phone "NULL"
        BOOLEAN is_active "NOT NULL DEFAULT TRUE"
        TIMESTAMPTZ created_at "NOT NULL DEFAULT NOW()"
        TIMESTAMPTZ updated_at "NOT NULL DEFAULT NOW()"
    }

    roles {
        BIGINT id PK "GENERATED ALWAYS AS IDENTITY"
        VARCHAR(50) name UK "NOT NULL (CUSTOMER, OWNER, PROFESSIONAL, ADMIN)"
        TIMESTAMPTZ created_at "NOT NULL DEFAULT NOW()"
    }

    user_roles {
        BIGINT user_id PK, FK "REFERENCES users(id) ON DELETE CASCADE"
        BIGINT role_id PK, FK "REFERENCES roles(id) ON DELETE CASCADE"
        TIMESTAMPTZ assigned_at "NOT NULL DEFAULT NOW()"
    }

    users ||--o{ user_roles : "assigned"
    roles ||--o{ user_roles : "granted_to"
```

## Relationships
- **`users` ↔ `roles` (Many-to-Many via `user_roles`):** A user can hold multiple roles (e.g., `CUSTOMER` and `OWNER`), and each role can be assigned to many users.
- **Referential Integrity:** Deleting a user or role cascades to `user_roles`.

