# MySchoolBoard

MySchoolBoard is a school management platform for primary and secondary schools. Designed with Nigerian schools in mind, it brings academic, administrative, financial, and communication activities together in one adaptable system.

## Vision

To make school management simpler, more connected, and more transparent for school leaders, teachers, parents, and students.

MySchoolBoard aims to help schools run efficiently, support teaching and learning, and give families better access to relevant information—while respecting each school's policies and protecting school records.

## Features

MySchoolBoard's features are at different stages of development. The platform is designed to cover:

- **School administration:** School profiles, academic sessions and terms, classes, subjects, timetables, and staff roles.
- **Admissions and student records:** Applications, enrolment, class history, promotions, transfers, and graduation.
- **Teaching and learning:** Teacher assignments, attendance, lesson notes, schemes of work, and learning resources.
- **Assessments and results:** Question banks, computer-based tests (CBT), grading, academic approvals, results, and report cards.
- **Fees and payments:** Fee schedules, balances, payment verification, receipts, and reconciliation.
- **Communication:** Notices, announcements, notifications, and parent and student portals.
- **Platform management:** School subscriptions, access permissions, reporting, and record recovery.

## Technology Stack

| Area            | Technology                       |
| --------------- | -------------------------------- |
| Application     | Next.js 16, React 19, TypeScript |
| Database        | PostgreSQL, Prisma               |
| Authentication  | Better Auth                      |
| Data validation | Zod                              |

## Project Status

**Updated:** 4 December 2026

**Status:** Development continues on the published `main` branch. Wilson has a loopback-only MVP Deployment and database, but MySchoolBoard has no user-accessible public URL and shared-user UAT is not ready.

**Current milestone:** MVP Deployment preparation. The latest `main` baseline is `c65709ff864ff412625c32a32fa4fcf143132b02`; the loopback application is live at `127.0.0.1:3117`, PostgreSQL 17.12 is running on `127.0.0.1:55432`, and the guarded initial Platform Super Admin login passed. Public access and complete synthetic role credential provisioning remain unresolved. GitHub Actions did not run and is not required for this milestone. Historical local engineering and browser evidence is documented separately and is not deployment evidence.

**Acceptance status:** Phases 10 and 11 and Phase 12 production readiness remain partial/not production-ready. See the [implementation roadmap](docs/roadmap/IMPLEMENTATION_ROADMAP.md), [deployment status](docs/architecture/DEPLOYMENT_AND_ENVIRONMENTS.md), and [MVP UAT plan](docs/quality/MVP_USER_ACCEPTANCE_TEST_PLAN_20261203.md).
