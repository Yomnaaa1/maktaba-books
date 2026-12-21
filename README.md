# 📚 Books Library — Full-Stack Bilingual Library Platform

A modern, portfolio-ready full-stack library catalog, reservation, payment, and email notification platform built with **Angular 22**, **Node.js (Express 5)**, **MongoDB**, **Paymob**, and **Nodemailer**.

---

## ✨ Key Features

- **Bilingual Experience (AR / EN)** — Seamless Arabic (`RTL`) & English (`LTR`) toggle persisted in `localStorage`.
- **Light & Dark Themes** — Warm alabaster paper light mode and deep obsidian-navy dark mode with antique brass accents.
- **50 Curated Books with Verified Covers** — Arabic & English classics, modern bestsellers, psychology, self-development, and software engineering titles with local verified covers in `books_front/public/covers/` (50/50 — zero broken external images or API rate limits) plus editorial typographic fallbacks.
- **Smart Discovery** — Debounced search across Arabic/English titles, authors, categories, and ISBN; category chips with live counts; language filter; sorting (`featured`, `rating`, `newest`, `title`).
- **Reservations + Online Payments (Paymob)** — Supports **Cash on Delivery** and optional **Online Card Checkout via Paymob** (`/v1/intention/` + HMAC-SHA512 verified webhook).
- **Async Email Queue (Nodemailer + MongoDB)** — Background `email_jobs` worker with unique deduplication keys, retries with exponential backoff, and HTML bilingual templates for reservation confirmation and admin status updates.
- **Hidden Admin Dashboard (`/admin`)** — Intentionally omitted from public navigation and protected on the backend via HMAC-signed `HttpOnly; SameSite=Strict` cookies and `crypto.timingSafeEqual`:
  - KPI stats cards (`totalBooks`, `activeBooks`, `totalReservations`, `newReservations`, `paidReservations`).
  - Full book CRUD: create, edit bilingual metadata, toggle featured spotlight, hide/show, and delete.
  - Reservation workflow: search (name, email, phone, book), filter by status, view payment method/status badges, update status inline (triggers customer status email), or delete.

---

## 🏗 Architecture

```text
maktaba-books/
├── books_back/                    # Node.js / Express 5 REST API + MongoDB
│   ├── server.js                  # Entry point, email worker & graceful shutdown
│   ├── seed-books.js              # Idempotent catalog seed script
│   ├── data/books.json            # Curated bilingual catalog (50 titles)
│   └── src/
│       ├── app.js                 # Express app, security headers, static SPA serving
│       ├── config/                # env.js & db.js (MongoDB connection + indexes)
│       ├── middleware/            # auth.js (signed cookie auth) & errorHandler.js
│       ├── services/              # paymobService.js & emailQueue.js (MongoDB worker)
│       ├── validators/            # Request normalization & validation
│       ├── controllers/           # books, reservations, payments, admin controllers
│       └── routes/                # Modular REST route definitions
└── books_front/                   # Angular 22 standalone SPA
    ├── public/covers/             # Verified book cover artwork (50/50)
    └── src/app/
        ├── core/                  # books-api.ts, theme.service.ts, i18n.service.ts
        └── pages/
            ├── library/           # Public storefront, details & checkout modals
            └── admin/             # Hidden protected KPI & CRUD dashboard (/admin)
```

---

## 🔌 REST API Endpoints

### Public
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | API & MongoDB health check |
| `GET` | `/api/categories` | Distinct active categories with counts |
| `GET` | `/api/books` | List books (`?search=&category=&language=&featured=&sort=&page=&limit=`) |
| `GET` | `/api/books/:id` | Single book details |
| `GET` | `/api/payments/config` | Returns `{ paymobEnabled, emailEnabled }` |
| `POST` | `/api/reservations` | Submit a Cash on Delivery reservation (+ queues confirmation email) |
| `POST` | `/api/payments/paymob/checkout` | Create a reservation & start a Paymob card checkout session |
| `GET` | `/api/payments/paymob/status/:reservationId` | Check payment status after redirect |
| `POST` | `/api/payments/paymob/webhook` | HMAC-SHA512 verified Paymob transaction webhook |

### Admin (`/admin`, cookie-authenticated)
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/admin/login` | Sign in and set `HttpOnly` session cookie |
| `GET` | `/api/admin/session` | Check authentication state |
| `POST` | `/api/admin/logout` | Clear session cookie |
| `GET` | `/api/admin/stats` | Dashboard KPI statistics |
| `GET` | `/api/admin/books` | List all books (supports `search`, `status`) |
| `POST` | `/api/admin/books` | Create a new book |
| `PATCH` | `/api/admin/books/:id` | Update book fields, `active`, or `featured` |
| `DELETE` | `/api/admin/books/:id` | Delete a book permanently |
| `GET` | `/api/admin/reservations` | List reservations (supports `status`, `search`) |
| `PATCH` | `/api/admin/reservations/:id` | Update reservation status (+ queues status email) |
| `DELETE` | `/api/admin/reservations/:id` | Delete a reservation |

---

## 🚀 Local Setup

1. **Configure Environment** (`books_back/.env`):
   Copy `books_back/.env.example` to `books_back/.env` and fill in:
   - Required: `MONGODB_URI`, `MONGODB_DB`, `PORT`, `ADMIN_PASSWORD`, `ADMIN_SESSION_SECRET`, `FRONTEND_URL`
   - Optional (Paymob online checkout): `PAYMOB_SECRET_KEY`, `PAYMOB_PUBLIC_KEY`, `PAYMOB_CARD_INTEGRATION_ID`, `PAYMOB_HMAC_SECRET`, `PAYMOB_NOTIFICATION_URL`
   - Optional (Email queue SMTP / Mailpit): `EMAIL_HOST`, `EMAIL_PORT`, `EMAIL_SECURE`, `EMAIL_FROM`, `EMAIL_USER`, `EMAIL_PASSWORD`

2. **Install & Seed** (first run):
   ```bash
   cd books_back && npm install && npm run seed
   cd ../books_front && npm install
   ```

3. **Run in Development**:
   ```bash
   # Terminal 1 — API Server (http://localhost:3000)
   cd books_back && npm start

   # Terminal 2 — Angular Dev Server (http://127.0.0.1:4200)
   cd books_front && npm start
   ```

4. **Production Build** (served directly by Express on port `3000`):
   ```bash
   cd books_front && npm run build
   cd ../books_back && npm start
   ```

5. **Admin Access**:
   Navigate directly to `http://localhost:3000/admin` (intentionally hidden from the public navbar and footer) and sign in with `ADMIN_PASSWORD`.

---

## 🔒 Security Highlights

- Signed `HttpOnly; SameSite=Strict` admin session cookies (`Secure` in production)
- Constant-time password, session HMAC, and Paymob SHA-512 webhook checks via `crypto.timingSafeEqual`
- Strict amount (`EGP` cents), currency, and integration ID verification on Paymob webhooks
- Regex-escaped search inputs & strict `ObjectId.isValid()` checks
- Cover URL validation (`https://` or local `/covers/...`)
- Hardening headers (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`) and `x-powered-by` disabled
