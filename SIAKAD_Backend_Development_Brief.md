# BACKEND DEVELOPMENT BRIEF --- SIAKAD JEGUK HIGH SCHOOL

## 1. Project Overview

Develop and complete the backend functionality for **SIAKAD JEGUK HIGH
SCHOOL**, a School Information and Academic Management System.

### Existing technology stack

-   Laravel 13
-   PHP 8.3+
-   Inertia.js 3
-   React + TypeScript
-   SQLite for local development (keep implementation database-agnostic
    where possible)
-   Spatie Laravel Permission for role and permission management
-   Laravel Fortify for authentication

The database migrations and Eloquent models have already been created
and reviewed. Continue development from the existing codebase.

**Do not rebuild the project from scratch.**

## 2. Main Objective

Complete the backend so that all existing frontend pages can operate
using real database data and actual backend functionality.

Implement CRUD operations, authentication, authorization, validation,
relationships, academic processes, and business logic.

Do not use hardcoded dummy arrays or static mock data as a substitute
for backend functionality.

## 3. Development Rules

Before writing or modifying code:

1.  Inspect the existing project structure.
2.  Review all existing migrations and Eloquent models.
3.  Review existing React/Inertia pages, layouts, components, hooks, and
    TypeScript types.
4.  Inspect existing routes, controllers, middleware, and authentication
    configuration.
5.  Identify existing implementations that can be reused.
6.  Identify missing functionality and inconsistencies between frontend,
    models, and database schema.

Follow these rules:

-   Preserve the existing frontend design and UI.
-   Do not redesign existing pages.
-   Do not unnecessarily rename or delete existing files.
-   Do not create duplicate models, migrations, controllers, or
    services.
-   Follow Laravel conventions and the existing project architecture.
-   Use Eloquent relationships instead of unrelated manual queries.
-   Use database transactions for operations involving multiple related
    records.
-   Use pagination for large datasets.
-   Use eager loading to prevent N+1 queries.
-   Use Form Request classes for validation and authorization.
-   Use Policies, Gates, or middleware for access control.
-   Never expose passwords, OTP values, or other sensitive information.
-   Use environment variables for configuration.
-   Do not silently modify the database schema. If a schema change is
    necessary, explain why and propose a new migration before
    implementing it.

## 4. Backend Development Scope

### A. Seeders and Factories

Create and complete:

-   `RoleSeeder`
-   `DatabaseSeeder`
-   Factories for major entities
-   Initial application settings
-   Optional development sample data

Initial roles:

-   `admin`
-   `guru`
-   `wali-kelas`
-   `siswa`
-   `orangtua`

Use Spatie Permission with guard `web`.

Create development accounts only when appropriate. Do not hardcode
production credentials.

### B. Authentication and Authorization

Implement:

-   Login and logout
-   Password reset and password change
-   OTP verification where required by the existing application
-   Authenticated user profile
-   Profile update and avatar upload
-   Account active/inactive validation
-   Role-based access control
-   Permission-based access control

Use the existing Laravel Fortify configuration where possible. Each role
must only access authorized pages, routes, and data.

### C. Role-Specific Dashboards

Create dashboard data for:

-   Admin
-   Teacher
-   Homeroom Teacher
-   Student
-   Parent

Dashboard statistics must be calculated from actual database records. Do
not use static numbers or dummy chart data.

### D. Academic Management

Implement backend functionality for:

-   Academic Years
-   Semesters
-   Subjects
-   Teachers
-   Students
-   Parents
-   School Classes
-   Student Parents
-   Class Students
-   Teaching Assignments
-   Homeroom Assignments
-   Schedules

Include CRUD, search, filters, pagination, relationship handling, and
relevant validation.

### E. Attendance Management

Implement:

-   Attendance Sessions
-   Student Attendances
-   Teacher Attendances
-   Attendance recapitulation
-   Attendance history
-   Attendance statistics

Ensure students can only be recorded for the appropriate attendance
session and class.

### F. Assessments and Grades

Implement:

-   Assessments
-   Grades
-   Report Cards
-   Report Card Details

Include score validation, grade calculation where appropriate,
publication status, and student-specific grade access.

### G. Learning Management

Implement:

-   Meetings
-   Learning Materials
-   Quizzes
-   Quiz Questions
-   Quiz Options
-   Quiz Attempts
-   Quiz Answers

Include quiz submission, answer validation, automatic grading for
objective questions, and appropriate handling of essay questions.

Respect quiz schedules, duration, attempt status, and publication
settings.

### H. Announcements and Guidance

Implement:

-   Announcements
-   Announcement Recipients
-   Guidance Records

Announcements must support role-based and class-based recipients.
Guidance records must only be accessible to authorized personnel.

### I. Financial Management

Implement:

-   Payment Types
-   Student Bills
-   Payments

Include:

-   Bill creation
-   Payment submission
-   Payment proof upload
-   Payment verification
-   Payment rejection
-   Payment status updates
-   Payment history
-   Financial recapitulation

Use database transactions when updating payment and bill statuses.
Restrict financial verification to authorized roles.

### J. Settings and Supporting Modules

Implement:

-   Application Settings
-   Password OTP
-   Digital Library
-   User Profile
-   Password Reset
-   File Upload Management

Validate file type, file size, and storage location. Use Laravel Storage
for uploaded files.

## 5. Backend Architecture

Organize backend code cleanly and follow the conventions already present
in the project.

Suggested structure:

``` text
app/
├── Http/
│   ├── Controllers/
│   │   ├── Auth/
│   │   ├── Admin/
│   │   ├── Teacher/
│   │   ├── Student/
│   │   ├── Parent/
│   │   └── Shared/
│   ├── Requests/
│   └── Resources/
├── Models/
├── Policies/
└── Services/

database/
├── factories/
└── seeders/
```

Adapt this structure to the existing project. Do not create unnecessary
architectural complexity.

Responsibilities:

-   **Controllers:** Handle HTTP requests and coordinate operations.
-   **Form Requests:** Validate and authorize incoming data.
-   **Services:** Handle reusable or complex business logic.
-   **Resources:** Format data when JSON responses are required.
-   **Policies:** Enforce resource-level authorization.
-   **Seeders:** Populate initial roles, permissions, and required
    system data.
-   **Factories:** Generate test and development data.

Do not create a service class for every simple CRUD operation without a
real need.

## 6. Routing and Inertia Integration

Organize routes according to the existing Inertia application
architecture.

Use appropriate route groups for:

-   Guest
-   Authenticated users
-   Admin
-   Teacher
-   Homeroom Teacher
-   Student
-   Parent

Apply middleware and authorization consistently. Use named routes and
follow existing naming conventions. Avoid duplicate routes.

Ensure route names used by React/TypeScript are consistent with Laravel
routes and Wayfinder if it is already configured.

The existing frontend uses React, TypeScript, and Inertia. Connect
backend functionality to existing pages without changing their visual
design.

Requirements:

-   Replace hardcoded mock data with database data.
-   Connect existing forms to actual backend submissions.
-   Implement proper loading and validation error handling.
-   Implement success and failure feedback using existing notification
    components.
-   Support pagination, search, filters, and sorting.
-   Ensure TypeScript types match actual backend response structures.
-   Preserve existing component and page structure wherever possible.
-   Use Inertia props and forms according to existing project
    conventions.

Do not introduce a separate API architecture if the existing application
already uses Inertia for these workflows.

## 7. Security and Data Integrity

Ensure:

-   Passwords are securely hashed.
-   OTP values are stored securely.
-   Unauthorized users cannot access other users' records.
-   Students can only access their own academic information.
-   Parents can only access information associated with their children.
-   Teachers can only manage their authorized teaching assignments.
-   Homeroom teachers can only manage their assigned classes.
-   Financial verification is restricted to authorized roles.
-   Uploaded files are validated.
-   Sensitive fields are hidden from responses.
-   Database operations preserve referential integrity.

Never rely only on frontend role checks for security.

## 8. Testing and Verification

After implementation, verify:

-   All routes load successfully.
-   CRUD operations work.
-   Validation errors are handled correctly.
-   Relationships return correct data.
-   Role and permission restrictions work.
-   File uploads work.
-   Authentication works.
-   Dashboard statistics use real database records.
-   Existing frontend pages receive the expected data.
-   Unnecessary duplicate queries are avoided.

Run relevant commands:

``` bash
php artisan route:list
php artisan migrate:status
php artisan db:seed
php artisan test
npm run build
```

Do not run destructive database commands such as `migrate:fresh` or
`db:wipe` without explicit approval.

Fix errors discovered during implementation.

## 9. Implementation Workflow

Work incrementally in this order:

1.  Inspect and audit the existing project.
2.  Complete Seeders and Factories.
3.  Complete Authentication and Authorization.
4.  Implement Academic Management.
5.  Implement Attendance Management.
6.  Implement Assessments, Grades, and Report Cards.
7.  Implement Learning Management.
8.  Implement Announcements and Guidance.
9.  Implement Financial Management.
10. Implement Settings and Supporting Modules.
11. Integrate all existing frontend pages.
12. Run tests and verify the application.

After completing each module:

-   Summarize files created or modified.
-   Explain the implemented functionality.
-   Report issues or schema inconsistencies.
-   Run relevant tests.
-   Wait for review before moving to the next major module.

## 10. Final Instructions to the AI Agent

Act as a senior Laravel backend developer.

Prioritize correctness, security, maintainability, and integration with
the existing frontend.

**Do not blindly generate code for every module at once.** Inspect the
project first, understand the existing implementation, and develop each
module systematically.

The final result must be a functional backend connected to the existing
SIAKAD JEGUK HIGH SCHOOL frontend, using real database data and
enforcing role-based access control.
