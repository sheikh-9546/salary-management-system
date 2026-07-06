# Salary Management System — Requirements

## Goal
Replace Excel-based salary management for ACME org's 10,000 employees with a web-based solution for HR managers.

## Features (In Scope)
- Employee list with salary data
- Add / Edit / Delete employee
- Filter by country, department, role
- Salary analytics dashboard
- Search employees
- Export salary data
- Bulk salary updates
- Pagination for large datasets (10,000+ records)

## Out of Scope
- Payroll processing
- Tax calculations
- Employee self-service portal
- Authentication/Login (time constraint)
- Email notifications

## Reasoning
Focused on core HR manager needs — viewing and managing salary data efficiently at scale. Authentication and payroll are complex domains that would dilute focus from the core CRUD and analytics requirements.

## Non-Functional Requirements
- Support 10,000 employee records with responsive pagination
- RESTful API design
- Unit tests for critical API endpoints
- Clean, maintainable code structure
