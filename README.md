<div align="center">

# 💸 Lein Dein

**Loan and collections management for small business owners.**
Track borrowers, loans and repayments. Chase overdue balances. Forecast cash flow with AI.

![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Prisma_7-336791?logo=postgresql&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind-4-06B6D4?logo=tailwindcss&logoColor=white)
![License](https://img.shields.io/badge/license-MIT-green)

[Live Demo](#) · [Report a Bug](../../issues) · [Request a Feature](../../issues)

</div>

<!--
  TODO before publishing:
  1. Replace the "Live Demo" link above with your deployed URL.
  2. Add screenshots to /docs/screenshots and update the paths below.
  3. Add a LICENSE file (or change the badge).
-->

---

## Table of Contents

- [Why Lein Dein?](#why-lein-dein)
- [Screenshots](#screenshots)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Architecture](#architecture)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Available Scripts](#available-scripts)
- [Project Structure](#project-structure)
- [API Reference](#api-reference)
- [Data Model](#data-model)
- [Deployment](#deployment)
- [Known Limitations](#known-limitations)
- [Roadmap](#roadmap)
- [Contributing](#contributing)
- [License](#license)

---

## Why Lein Dein?

Small shop owners, traders and lenders often track money lent to customers in notebooks, spreadsheets or memory. That makes it hard to know who owes what, what is overdue, and when cash will actually come in.

Lein Dein replaces that with one place to:

- keep borrower and loan records,
- log full or partial repayments,
- see what is due today and what is overdue,
- follow up with borrowers on WhatsApp in one click,
- and estimate the next 30, 60 or 90 days of collections.

---

## Screenshots

> Add your own screenshots here. A dashboard and a mobile view make the biggest difference.

| Dashboard                                    | Loan Board                                  |
| -------------------------------------------- | ------------------------------------------- |
| ![Dashboard](docs/screenshots/dashboard.png) | ![Kanban board](docs/screenshots/board.png) |

| AI Cash-Flow Forecast                      | Voice Entry                                |
| ------------------------------------------ | ------------------------------------------ |
| ![Forecast](docs/screenshots/forecast.png) | ![Voice entry](docs/screenshots/voice.png) |

---

## Features

### Lending and collections

- **Borrower and loan management:** Create borrower profiles with loans, including principal, interest type and rate, lending date, due date and notes.
- **Repayment tracking:** Record payments by payment method, apply partial payments against the outstanding balance, or settle a loan in full. Payment records and balance/status updates are written in a single Prisma transaction, so they never go out of sync.
- **Collections dashboard:** View lending and pending-balance summaries, due-today and overdue amounts, and borrower/loan status on a searchable Kanban-style board.
- **Payment history and reports:** Browse paginated recent payments, see totals by payment method, and export loan and payment data to Excel.
- **Borrower follow-up:** Open a prefilled WhatsApp message with the borrower's outstanding amount, ready for you to review and send.

### AI-assisted workflows

- **Voice entry:** Speak borrower and loan details. Audio is transcribed with Groq Whisper, and a Groq language model extracts structured fields into the form.
- **Cash-flow forecast:** Generate 30-, 60- or 90-day collection forecasts from historical payment activity and upcoming dues.

### Accounts

- Email registration with one-time passcode (OTP) verification, sign in/out, and profile management.
- Plan information page and a support contact form.

> **Note:** AI forecasts are estimates, not financial advice. WhatsApp reminders open as prefilled messages and are never sent automatically.

---

## Tech Stack

| Layer                | Technology                                                             |
| -------------------- | ---------------------------------------------------------------------- |
| Framework            | Next.js 16 (App Router), React 19, JavaScript                          |
| Styling and UI       | Tailwind CSS 4, Lucide React                                           |
| Database             | PostgreSQL, Prisma 7 (with `pg` adapter)                               |
| Validation and forms | Zod, React Hook Form                                                   |
| AI                   | Groq API (Whisper for transcription, LLM for extraction and forecasts) |
| Integrations         | Nodemailer (Gmail OAuth2), Razorpay (order creation), ExcelJS          |
| Charts               | Recharts                                                               |

---

## Architecture

The backend follows a layered design so HTTP handling, business rules and database access stay separate.

```mermaid
flowchart LR
    UI[React UI<br/>Next.js App Router] --> RH[Route Handlers<br/>/api/*]
    RH -->|auth + validation| SVC[Services<br/>business logic]
    SVC --> REPO[Repositories<br/>data access]
    REPO --> DB[(PostgreSQL<br/>via Prisma)]
    SVC --> EXT[External services<br/>Groq · Gmail · Razorpay]
```

| Layer              | Responsibility                                             |
| ------------------ | ---------------------------------------------------------- |
| **Route Handlers** | Handle HTTP, read the auth cookie, validate input with Zod |
| **Services**       | Implement business rules and call external APIs            |
| **Repositories**   | Encapsulate all database queries and persistence           |

Other design decisions:

- **Decimal money columns:** Loan amounts use PostgreSQL decimal types to avoid floating-point rounding errors.
- **Atomic repayments:** Recording a payment and updating the loan balance/status happen in one transaction.
- **Soft deletes:** Borrowers and loans use soft-delete flags, so records are never lost by accident.
- **Audit logging:** Create, update, delete and restore actions are recorded per user.
- **Indexed lookups:** Common queries by user, status, borrower and date are indexed.

---

## Getting Started

### Prerequisites

- Node.js **20.9+** and npm
- A PostgreSQL database (local or hosted)
- _Optional:_ credentials for Gmail OAuth2, Groq and Razorpay, depending on which features you want to use

### 1. Clone and install

```bash
git clone https://github.com/shubh-Rocks/MyMoney.git
cd MyMoney
npm install
```

The `postinstall` script generates the Prisma client. If Prisma complains during install, set `DATABASE_URL` first (next step) and re-run `npm install`.

### 2. Configure environment variables

Create a `.env` file in the project root (see [Environment Variables](#environment-variables)). **Never commit this file.**

### 3. Run database migrations

```bash
npx prisma migrate dev
```

### 4. Start the dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Environment Variables

```dotenv
# ── Required ──────────────────────────────────────────────
DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/DATABASE?sslmode=require"
JWT_SECRET="replace-with-a-long-random-secret"

# ── Email (registration OTP + support form) ───────────────
GOOGLE_USER="your-account@gmail.com"
GOOGLE_CLIENT_ID="your-google-oauth-client-id"
GOOGLE_CLIENT_SECRET="your-google-oauth-client-secret"
GOOGLE_REFRESH_TOKEN="your-google-oauth-refresh-token"

# ── AI (voice entry + cash-flow forecast) ─────────────────
GROQ_API_KEY="your-groq-api-key"

# ── Payments (Razorpay order flow only) ───────────────────
NEXT_PUBLIC_RAZORPAY_KEY_ID="your-razorpay-key-id"
RAZORPAY_KEY_SECRET="your-razorpay-key-secret"

# ── Optional ──────────────────────────────────────────────
# NEXT_PUBLIC_API_URL="http://localhost:3000"
```

| Variable                                             |   Required   | Used for                                   |
| ---------------------------------------------------- | :----------: | ------------------------------------------ |
| `DATABASE_URL`                                       |      ✅      | PostgreSQL connection (app and Prisma CLI) |
| `JWT_SECRET`                                         |      ✅      | Signing and verifying auth tokens          |
| `GOOGLE_*` (4 vars)                                  |  For email   | OTP emails and support requests            |
| `GROQ_API_KEY`                                       |    For AI    | Voice entry and forecasts                  |
| `NEXT_PUBLIC_RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET` | For Razorpay | Order creation                             |
| `NEXT_PUBLIC_API_URL`                                |      ❌      | Override the API base URL                  |

The Google OAuth credentials must be authorized to send mail through Gmail. Features whose credentials are missing will not work, but the rest of the app will.

---

## Available Scripts

| Command                     | Description                              |
| --------------------------- | ---------------------------------------- |
| `npm run dev`               | Start the development server             |
| `npm run build`             | Create a production build                |
| `npm run start`             | Serve the production build               |
| `npm run lint`              | Run ESLint                               |
| `npx prisma generate`       | Generate the Prisma client               |
| `npx prisma migrate dev`    | Create and apply development migrations  |
| `npx prisma migrate deploy` | Apply committed migrations in production |

> There is no test script defined yet. See the [Roadmap](#roadmap).

---

## Project Structure

```text
src/
├── app/
│   ├── (auth)/             Sign-in, registration, email verification
│   ├── (landingPage)/      Public landing page
│   ├── (main)/             Dashboard, payments, profile, AI insights, help, plans
│   └── api/                Route Handler endpoints
├── components/             Dashboard, forms, landing, layout, UI components
├── errors/                 Application error types
├── lib/                    Prisma, auth, API client, shared utilities
├── provider/               Client-side auth provider
├── repositories/           Database queries and persistence
├── services/               Business logic and external integrations
└── validations/            Zod input schemas
prisma/
├── migrations/             Migration history
└── schema.prisma           Models and enums
```

---

## API Reference

All endpoints live under `/api`. Authenticated endpoints read the `token` cookie set at login.

### Auth

| Method | Endpoint               | Description                           |
| ------ | ---------------------- | ------------------------------------- |
| `POST` | `/api/auth/register`   | Register and start email verification |
| `POST` | `/api/auth/verify-otp` | Verify the email OTP                  |
| `POST` | `/api/auth/resend-otp` | Resend the verification code          |
| `POST` | `/api/auth/login`      | Sign in                               |
| `POST` | `/api/auth/logout`     | Sign out                              |
| `GET`  | `/api/auth/me`         | Get the current user                  |

### Lending

| Method        | Endpoint                    | Description                                      |
| ------------- | --------------------------- | ------------------------------------------------ |
| `GET`, `POST` | `/api/borrowers`            | List borrowers, or create a borrower with a loan |
| `GET`         | `/api/dashboard`            | Dashboard summary data                           |
| `POST`        | `/api/payments`             | Record a loan payment                            |
| `PATCH`       | `/api/loans/:loanId/settle` | Settle a loan                                    |
| `GET`         | `/api/payments/recent`      | Paginated recent payments                        |
| `GET`         | `/api/payments/methods`     | Totals by payment method                         |
| `POST`        | `/api/excel-export`         | Export data for a date range and payment type    |

### AI

| Method | Endpoint                     | Description                                        |
| ------ | ---------------------------- | -------------------------------------------------- |
| `GET`  | `/api/ai/cash-flow?range=30` | 30-, 60- or 90-day cash-flow forecast              |
| `POST` | `/api/ai/voice`              | Transcribe audio and extract borrower/loan details |

### Account and misc

| Method         | Endpoint            | Description                     |
| -------------- | ------------------- | ------------------------------- |
| `GET`, `PATCH` | `/api/user/profile` | Read or update profile          |
| `POST`         | `/api/contact`      | Send a support request by email |
| `POST`         | `/api/create-order` | Create a Razorpay order         |

---

## Data Model

```mermaid
erDiagram
    User ||--o| UserProfile : has
    User ||--o{ Borrower : owns
    User ||--o{ AuditLog : generates
    User ||--o{ VerificationToken : receives
    Borrower ||--o{ Loan : has
    Loan ||--o{ LoanPayment : receives
```

| Model                  | Purpose                                               |
| ---------------------- | ----------------------------------------------------- |
| **User / UserProfile** | Account credentials and business details              |
| **VerificationToken**  | Email OTPs and their expiry                           |
| **Borrower**           | Customer contact and address info                     |
| **Loan**               | Principal, interest terms, due dates, balance, status |
| **LoanPayment**        | Individual repayments: date, method, amount           |
| **AuditLog**           | Create / update / delete / restore history per user   |

---

## Deployment

1. Deploy as a Next.js app (for example on Vercel, Render or a VPS) with a managed PostgreSQL database.
2. Set the [environment variables](#environment-variables) in your hosting platform.
3. Apply migrations:

   ```bash
   npx prisma migrate deploy
   ```

Never expose server-side secrets through `NEXT_PUBLIC_` variables. Only the Razorpay **key ID** is public.

---

## Known Limitations

- The pricing page and the Razorpay order-creation endpoint exist, but there is **no complete subscription lifecycle** (recurring billing and payment confirmation) yet.
- WhatsApp follow-ups open a prefilled message; they are **not sent automatically**.
- AI forecasts are **estimates** based on past activity and upcoming dues.
- No automated tests yet.

---

## Roadmap

- [ ] Automated tests (unit tests for services, integration tests for payments)
- [ ] Razorpay payment confirmation (webhooks) and subscription handling
- [ ] Automatic due-date reminders (SMS / email)
- [ ] Multi-language support
- [ ] Per-borrower statements as PDF
- [ ] CI pipeline (lint + build on every PR)

---

## Contributing

Contributions are welcome.

1. Fork the repo
2. Create a branch: `git checkout -b feature/your-feature`
3. Commit your changes: `git commit -m "Add your feature"`
4. Push and open a Pull Request

---

## License

Distributed under the MIT License. See `LICENSE` for details.

---

<div align="center">

Built by [Shubh](https://github.com/shubh-Rocks)

</div>
