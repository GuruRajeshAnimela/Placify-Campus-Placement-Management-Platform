# PLACIFY – Microservices Architecture & Database Design

## 1. MySQL Database Creation Commands

```sql
CREATE DATABASE IF NOT EXISTS placify_auth_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE DATABASE IF NOT EXISTS placify_student_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE DATABASE IF NOT EXISTS placify_job_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE DATABASE IF NOT EXISTS placify_application_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

## 2. Folder Structure

```text
a:\Placify\
├── ARCHITECTURE.md
├── database\
│   └── init.sql
├── start-all.ps1
├── stop-all.ps1
├── backend\
│   ├── auth-service\              (Spring Boot 3.5.4 | Port 8081 | placify_auth_db)
│   ├── student-service\           (Spring Boot 3.5.4 | Port 8082 | placify_student_db)
│   ├── job-service\               (Spring Boot 3.5.4 | Port 8083 | placify_job_db)
│   └── application-service\       (Spring Boot 3.5.4 | Port 8084 | placify_application_db)
└── frontend\                      (React 19 + Vite + Tailwind CSS + Motion | Port 5173)
```

## 3. Port Allocation

| Service | Port | Database | Responsibility |
| --- | --- | --- | --- |
| `auth-service` | `8081` | `placify_auth_db` | Universities, Users, BCrypt auth, JWT issuance, role & university claims |
| `student-service` | `8082` | `placify_student_db` | Student profiles, academic records, PDF resume storage & secure download |
| `job-service` | `8083` | `placify_job_db` | Companies, admin verification, jobs, eligibility rules, custom hiring stages |
| `application-service` | `8084` | `placify_application_db` | Applications, dynamic stage progress tracker, interviews, placement results |
| `frontend` | `5173` | — | Role-based SaaS UI (Student, Recruiter, Admin) with multi-university branding |

## 4. Required Maven Dependencies (per Microservice)

- `org.springframework.boot:spring-boot-starter-web`
- `org.springframework.boot:spring-boot-starter-data-jpa`
- `org.springframework.boot:spring-boot-starter-security`
- `org.springframework.boot:spring-boot-starter-validation`
- `com.mysql:mysql-connector-j` (runtime)
- `io.jsonwebtoken:jjwt-api:0.12.6`, `jjwt-impl:0.12.6`, `jjwt-jackson:0.12.6`
- `org.springframework.boot:spring-boot-starter-test` (test)

## 5. Inter-Service REST Communication Design

- Every client request carries `Authorization: Bearer <JWT>`.
- Each microservice independently verifies the JWT signature and extracts `userId`, `role`, and `universityId` from the verified token claims (never trusting frontend-supplied role or university IDs).
- **Synchronous REST calls (forwarding the caller's Bearer JWT)**:
  - `job-service` (`8083`) -> `student-service` (`8082`): `GET /api/students/me` during real-time eligibility evaluation (`GET /api/jobs/{id}/eligibility-check`).
  - `application-service` (`8084`) -> `job-service` (`8083`): `GET /api/jobs/{id}`, `GET /api/jobs/{id}/stages`, and `GET /api/jobs/{id}/eligibility-check` when a student submits an application.
  - `application-service` (`8084`) -> `student-service` (`8082`): `GET /api/students/me` on application submission (snapshots academic metadata & resume presence), and `PATCH /api/students/{userId}/placement` when a recruiter marks a candidate `SELECTED`.
