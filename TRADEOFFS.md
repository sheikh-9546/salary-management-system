# Trade-offs & Decisions

## Database: SQLite over PostgreSQL
**Decision:** SQLite  
**Reasoning:** Zero-config setup, single-file database, sufficient for 10k records in an assessment context. PostgreSQL would be better for production multi-user concurrency but adds deployment complexity.

## Frontend: React + Vite over Next.js
**Decision:** React with Vite  
**Reasoning:** Simpler SPA setup for a dashboard app. No SSR needed for an internal HR tool. Vite provides fast dev experience.

## Styling: Tailwind CSS
**Decision:** Tailwind CSS  
**Reasoning:** Rapid UI development with consistent design system. No separate CSS files to maintain.

## Authentication: Skipped
**Decision:** No auth layer  
**Reasoning:** Time constraint per requirements. Would add JWT/session management, user roles, and security testing — out of scope.

## Pagination: Server-side
**Decision:** Server-side pagination with limit/offset  
**Reasoning:** Loading 10k records client-side would degrade performance. API returns paginated results with total count.

## Seed Data: Faker.js
**Decision:** @faker-js/faker for realistic test data  
**Reasoning:** Generates diverse names, countries, departments, and salary ranges for meaningful analytics demos.

## Bulk Updates: Percentage-based
**Decision:** Apply percentage increase/decrease to filtered employee sets  
**Reasoning:** Common HR operation (annual raise). Implemented via dedicated API endpoint rather than client-side loops.

## AI Tools
**Decision:** Cursor + Claude AI used for scaffolding and implementation  
**Reasoning:** Accelerates boilerplate while maintaining human review of architecture and business logic.
