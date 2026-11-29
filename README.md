# 🛡️ SafeTrip Explorer PH

Security-focused full-stack web app built with Next.js, TypeScript and PostgreSQL.
Started as an Information Security course project, then scanned with OWASP ZAP and
hardened through remediation pull requests.

## What it demonstrates

- **Authentication:** JWT access and refresh tokens, refresh token rotation, HTTP-only cookies
- **Authorization:** role-based access control (RBAC) on protected routes and API endpoints
- **Session management:** stored refresh tokens, expiry, device tracking
- **Web security:** CSRF protection, HTTP security headers, secure cookie handling
- **Password handling:** hashing and verification, no plain-text storage
- **Input validation:** server-side request, email and password validation

## Security testing and remediation

Scanned the running app with OWASP ZAP, reviewed the code, and fixed findings through pull requests:

- Security headers and cross-origin signup access: [#3](https://github.com/wendev27/SafetripExplorerPH/pull/3) to [#6](https://github.com/wendev27/SafetripExplorerPH/pull/6)

## Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js, React, TypeScript, Tailwind CSS |
| Backend | Next.js API routes |
| Database | PostgreSQL |
| Auth | JWT, HTTP-only cookies |
| Testing | OWASP ZAP |

## Authentication flow

Register → hash password → login → verify credentials → issue access and refresh tokens →
store refresh token → set HTTP-only cookie → on access token expiry, validate refresh
token → rotate and issue new tokens.

## Scope and limitations

Built for learning, not production. It has not been independently audited.
Not implemented: MFA, account lockout, audit logging, refresh token revocation lists.
