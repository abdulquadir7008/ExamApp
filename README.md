# Exam Management System

A full-stack exam management application built with **Symfony 7 (PHP 8.2)** and **React 18 + TypeScript**, containerised with Docker.

---

## Architecture Overview

```
exam-app/
├── backend/          # Symfony 7 PHP API
│   ├── src/
│   │   ├── Controller/   # HTTP layer (ExamController, AttemptController)
│   │   ├── Service/      # Business logic (ExamService, AttemptService)
│   │   ├── Repository/   # Data access (ExamRepository, StudentAttemptRepository)
│   │   ├── Entity/       # Doctrine ORM entities (Exam, StudentAttempt)
│   │   ├── DTO/          # Input/output data transfer objects
│   │   └── Exception/    # Typed domain exceptions
│   ├── migrations/       # Doctrine DB migrations
│   ├── tests/
│   │   ├── Unit/         # PHPUnit unit tests (service + entity logic)
│   │   └── Integration/  # WebTestCase API integration tests
│   └── Dockerfile
├── frontend/         # React 18 + TypeScript
│   ├── src/
│   │   ├── api/          # Axios API client modules
│   │   ├── components/
│   │   │   ├── admin/    # Admin views (ExamForm, AdminAttemptTable, AdminView)
│   │   │   └── student/  # Student views (ExamDashboard, StudentAttemptTable, StudentView)
│   │   ├── hooks/        # useExams, useStudentExam custom hooks
│   │   ├── types/        # TypeScript interfaces
│   │   └── utils/        # Date formatting helpers
│   └── Dockerfile
└── docker-compose.yml
```

---

## Prerequisites

- **Docker Desktop** (v4.0+) with Docker Compose v2
- Ports **3000**, **8080**, and **5432** must be free on your host machine

---

## Quick Start

```bash
cd exam-app
docker compose up --build
```

> If your Docker installation only supports the legacy CLI, use `docker-compose up --build`.

### Access the app

| Service  | URL                        |
|----------|---------------------------|
| Frontend | http://localhost:3000       |
| API      | http://localhost:8080/api   |

---

## Running the Tests

```bash
docker compose exec api php bin/phpunit
```

```bash
docker compose exec frontend npm test
```

> If your Docker installation uses the legacy CLI, replace `docker compose` with `docker-compose`.

---

## API Reference

### Exams (Admin)

| Method | Endpoint                        | Description                              |
|--------|----------------------------------|------------------------------------------|
| GET    | `/api/exams`                    | List all exams                           |
| GET    | `/api/exams/{id}`               | Get a single exam                        |
| POST   | `/api/exams`                    | Create an exam                           |
| PUT    | `/api/exams/{id}`               | Update exam (resets all attempt history) |
| GET    | `/api/exams/{id}/attempts`      | All student attempts (admin view, UTC)   |

### Attempts (Student)

| Method | Endpoint                                      | Description                    |
|--------|-----------------------------------------------|-------------------------------|
| GET    | `/api/exams/{id}/student-detail?studentId=x`  | Exam detail + attempt stats    |
| GET    | `/api/exams/{id}/my-attempts?studentId=x`     | Student's own attempts         |
| POST   | `/api/exams/{id}/attempts`                    | Start a new attempt            |
| PATCH  | `/api/attempts/{attemptId}/submit`            | Submit (complete) an attempt   |

### Create Exam — Validation Rules

```json
{
  "id":              "<UUID v4>",
  "title":           "Any language / special chars",
  "maxAttempts":     3,
  "cooldownMinutes": 30
}
```

- `id`: valid GUID/UUID v4
- `title`: non-empty, any unicode
- `maxAttempts`: integer 1–1000
- `cooldownMinutes`: integer 0–525600

---

## Business Rules

| Rule | Implementation |
|------|----------------|
| Exam update resets history | `ExamService::updateExam()` calls `AttemptRepository::deleteAllForExam()` before flush |
| Cooldown enforcement | `AttemptService::startAttempt()` computes `lastAttempt.startTime + cooldownMinutes` vs `now()` |
| No attempts remaining | Count check against `exam.maxAttempts` before allowing start |
| State strictness | `StudentAttempt::complete()` throws `InvalidAttemptStateTransitionException` if already completed |
| In-progress guard | Only one in-progress attempt allowed at a time per student |

---

## View Switching

The UI has **Admin** and **Student** toggle buttons in the top navigation bar:

- **Admin view**: create/edit exams, view all student attempts (UTC timestamps)
- **Student view**: pick a student ID, browse exams, start/submit attempts, view personal history (local timezone)

To simulate different students, change the **Student ID** field in the Student view (e.g. `student_1`, `student_2`).

---

## Seeded Demo Data

The application seeds the following data on startup:

| Exam | Max Attempts | Cooldown |
|------|-------------|----------|
| PHP Fundamentals Assessment | 3 | 30 min |
| Symfony Advanced Patterns — Módulo 2 | 5 | None |
| React & TypeScript: 日本語テスト | 2 | 60 min |

`student_1` has one completed attempt on exam 1 and one in-progress attempt on exam 2.
