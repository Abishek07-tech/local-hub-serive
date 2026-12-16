# Local Living & Service Hub

> **Find a home. Find trusted services. Manage your living.**

A full-stack modular monolith platform connecting home seekers, renters, and residents with property owners and local service professionals in **Coimbatore, Tamil Nadu, India**.

---

## Tech Stack

- **Frontend:** Next.js 16 (App Router), React 19, TypeScript (`strict: true`), Tailwind CSS v4
- **Backend:** Java 21, Spring Boot 4.2, Spring Security, Spring Data JPA, Hibernate, Bean Validation
- **Database:** PostgreSQL 18, Flyway (`V1`–`V7` migrations)
- **Infrastructure & CI:** Docker Compose, GitHub Actions

---

## Core Modules Implemented

1. **Authentication & RBAC (`auth`, `user`):** Registration, login, BCrypt password hashing, and role-based access (`CUSTOMER`, `OWNER`, `PROFESSIONAL`, `ADMIN`).
2. **Property & Location (`property`, `location`, `listing`):** Coimbatore locality management, owner property CRUD, listing publication, and availability status rules.
3. **Rental Cost Transparency (`rental`, `enquiry`):** Versioned rental costs (fixed + custom items) and enquiry submission with preserved cost snapshots.
4. **Service Discovery & Bookings (`service`, `professional`, `booking`):** Service categories, professional profiles, service areas, availability slots, and booking requests.
5. **Quotations & Jobs (`quotation`, `job`):** Structured quotes, customer accept/reject, automatic job creation, and state-machine progress tracking.
6. **Records & Oversight (`document`, `review`, `homepassport`, `maintenance`, `audit`, `admin`, `dispute`, `notification`):** Document metadata, job reviews, Digital Home Passport, maintenance requests, audit logs, admin moderation, disputes, and in-app notifications.

---

## Local Development Setup

### 1. Start PostgreSQL
Create the `local_hub` database locally (or use `docker compose up -d`).

### 2. Run Backend (`http://localhost:8080`)
```bash
cd backend
DB_PASSWORD=postgres ./mvnw spring-boot:run
```

### 3. Run Frontend (`http://localhost:3000`)
```bash
cd frontend
npm install
npm run dev
```

### 4. Run Tests & Checks
```bash
# Backend tests (includes Flyway + Hibernate schema validation)
cd backend && DB_PASSWORD=postgres ./mvnw test

# Frontend checks
cd frontend && npx tsc --noEmit && npm run build && npm run lint
```

