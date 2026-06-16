# nexus — Digital Presence Management Platform

A full-stack web application for managing client website services. Built with React + Vite (frontend) and Node.js + Express + MySQL (backend).

---

## 🏗️ Project Structure

```
nexus/
├── client/          # React frontend (Vite)
│   ├── src/
│   │   ├── components/
│   │   │   ├── layout/      # Navbar, Footer
│   │   │   ├── sections/    # Hero, Services, HowItWorks, Portfolio, Contact
│   │   │   └── ui/          # RouteGuards
│   │   ├── pages/
│   │   │   ├── public/      # Landing, Login, Register, AdminLogin, Verify, etc.
│   │   │   ├── client/      # Dashboard, Site, Invoices, Tickets, Profile
│   │   │   └── admin/       # Overview, Clients, Invoices, Tickets, Deployment, Quotes
│   │   ├── context/         # AuthContext
│   │   ├── services/        # Axios API instance
│   │   └── i18n/            # EN + AR translations
└── server/          # Node.js + Express backend
    ├── config/
    │   ├── database.js      # MySQL connection pool
    │   └── schema.sql       # Full database schema + seed data
    ├── controllers/         # authController, clientController, adminController, publicController
    ├── middleware/          # auth.js (JWT + role guards)
    ├── routes/              # index.js (all API routes)
    └── utils/               # email.js (Nodemailer)
```

---

## ⚡ Quick Start

### Prerequisites
- Node.js 18+
- MySQL 8.0+ (MySQL Workbench recommended)
- Git

---

### 1. Database Setup (MySQL Workbench)

1. Open **MySQL Workbench** and connect to your local server
2. Open a new SQL tab and run:

```sql
SOURCE /path/to/nexus/server/config/schema.sql;
```

Or paste the contents of `server/config/schema.sql` into the query editor and execute.

This creates the `nexus_db` database with all tables and seeds default plans.

---

### 2. Backend Setup

```bash
cd server

# Copy env file and fill in your values
cp .env.example .env
```

Edit `.env`:
```env
PORT=5000
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=YOUR_MYSQL_PASSWORD
DB_NAME=nexus_db

JWT_SECRET=change_this_to_a_long_random_string
JWT_EXPIRES_IN=7d

SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_gmail@gmail.com
SMTP_PASS=your_gmail_app_password   # Use Gmail App Password, not your login password
SMTP_FROM=nexus <your_gmail@gmail.com>

CLIENT_URL=http://localhost:5173

ADMIN_SECRET=your_secret_key_for_admin_registration
```

> **Gmail App Password**: Go to Google Account → Security → 2-Step Verification → App passwords → Create one for "Mail"

Install dependencies and start:

```bash
npm install
npm run dev       # Development (requires nodemon: npm i -g nodemon)
# OR
npm start         # Production
```

The API will run at `http://localhost:5000`

---

### 3. Frontend Setup

```bash
cd client
npm install
npm run dev
```

The app will run at `http://localhost:5173`

---

### 4. Create Your First Admin Account

The admin registration is protected by `ADMIN_SECRET`. Use this API call once to create your admin:

```bash
curl -X POST http://localhost:5000/api/admin/register \
  -H "Content-Type: application/json" \
  -d '{
    "full_name": "Your Name",
    "email": "admin@yourcompany.com",
    "password": "SecurePass123",
    "admin_secret": "your_admin_secret_from_env"
  }'
```

Or use **Postman** / **Insomnia** with the same request body.

Then log in at: `http://localhost:5173/admin/login`

---

## 🗄️ Database Schema

| Table | Description |
|-------|-------------|
| `users` | Clients and admins |
| `email_verifications` | Email verification tokens |
| `password_resets` | Password reset tokens |
| `plans` | Service tiers (Starter, Professional, Enterprise) |
| `sites` | One website per client with status + deployment stage |
| `invoices` | Annual billing records |
| `tickets` | Support tickets from clients |
| `ticket_messages` | Thread messages on tickets |
| `quote_requests` | Public contact form submissions |

---

## 🔐 Authentication Flow

1. Client registers → email verification sent
2. Client clicks link → account activated
3. Client logs in → JWT token issued (7 days)
4. All `/api/client/*` routes require valid JWT + `is_verified = true`
5. All `/api/admin/*` routes require valid JWT + `role = 'admin'`
6. Admin logs in at `/admin/login` (separate UI)

---

## 📡 API Reference

### Public
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/public/quote` | Submit quote request |
| GET  | `/api/public/plans` | Get available plans |

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new client |
| GET  | `/api/auth/verify-email?token=` | Verify email |
| POST | `/api/auth/login` | Login |
| POST | `/api/auth/forgot-password` | Send reset email |
| POST | `/api/auth/reset-password` | Reset password |
| GET  | `/api/auth/me` | Get current user |

### Client (requires auth)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET  | `/api/client/dashboard` | Overview + stats |
| GET  | `/api/client/site` | Website info + stage |
| GET  | `/api/client/invoices` | All invoices |
| GET  | `/api/client/tickets` | All tickets |
| POST | `/api/client/tickets` | Create ticket |
| POST | `/api/client/tickets/:id/reply` | Reply to ticket |
| PUT  | `/api/client/profile` | Update profile |

### Admin (requires admin role)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET  | `/api/admin/overview` | Dashboard stats |
| GET  | `/api/admin/clients` | List all clients |
| GET  | `/api/admin/clients/:id` | Client detail |
| POST | `/api/admin/clients/:id/site` | Create/update site |
| POST | `/api/admin/clients/:id/invoices` | Create invoice |
| GET  | `/api/admin/invoices` | All invoices |
| PATCH| `/api/admin/invoices/:id/status` | Mark paid/unpaid |
| GET  | `/api/admin/tickets` | All tickets |
| POST | `/api/admin/tickets/:id/reply` | Reply to ticket |
| GET  | `/api/admin/deployment` | Deployment tracker |
| GET  | `/api/admin/quotes` | Quote requests |
| PATCH| `/api/admin/quotes/:id` | Update quote status |

---

## 🎨 Design System

| Token | Value | Usage |
|-------|-------|-------|
| `void` | `#050510` | Main background |
| `navy` | `#0A0A1F` | Secondary background |
| `glass` | `#1A1A2E` | Card backgrounds |
| `cyan` | `#00F5FF` | Primary accent, CTAs |
| `plasma` | `#BF00FF` | Secondary accent, admin |
| `alert` | `#FF006E` | Errors, urgent states |
| `ghost` | `#E8E8FF` | Primary text |
| `muted` | `#9999CC` | Secondary text |
| `dim` | `#4444AA` | Tertiary / disabled |

**Fonts:**
- `Orbitron` — Display/headings (futuristic)
- `Inter` — Body text (readable)
- `JetBrains Mono` — Labels, code, metadata

---

## 🌍 Bilingual Support

The app supports **English** and **Arabic (RTL)** via `react-i18next`.

- Language toggle is in the top navigation bar
- `localStorage` persists the language choice
- `document.dir` flips to `rtl` automatically for Arabic
- All translations are in `src/i18n/locales/en.json` and `ar.json`

---

## 🚀 Production Deployment

### Frontend (Vercel / Netlify)
```bash
cd client
npm run build
# Deploy the dist/ folder
```

Set environment variable:
```
VITE_API_URL=https://your-api-domain.com/api
```

### Backend (Railway / Render / VPS)
```bash
cd server
# Set all .env variables in your hosting platform
npm start
```

### MySQL
- Use Railway's MySQL plugin, PlanetScale, or your own server
- Run `schema.sql` once to initialize

---

## 🔒 Security Features

- **JWT authentication** with 7-day expiry
- **bcryptjs** password hashing (12 salt rounds)
- **Email verification** required before login
- **Admin secret** protects admin account creation
- **Rate limiting** on auth endpoints (10 req/15min)
- **Helmet.js** HTTP security headers
- **CORS** restricted to frontend URL
- **SQL injection prevention** via parameterized queries (mysql2)
- **Input validation** via express-validator

---

## 📦 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Vite, TailwindCSS 3, React Router 6 |
| Animations | Framer Motion, react-intersection-observer |
| State | React Context + localStorage |
| i18n | react-i18next |
| HTTP Client | Axios |
| Backend | Node.js, Express.js |
| Database | MySQL 8 (via mysql2 connection pool) |
| Auth | JWT (jsonwebtoken) + bcryptjs |
| Email | Nodemailer (SMTP) |
| Security | Helmet, express-rate-limit, express-validator |
| Notifications | react-hot-toast |
| Icons | Lucide React |

---

## 🔧 Customization

### Change the brand name
Search and replace `nexus` across:
- `client/src/components/layout/Navbar.jsx`
- `client/src/components/layout/Footer.jsx`
- `client/index.html`
- All auth pages

### Add portfolio items
Edit the `PROJECTS` array in:
`client/src/components/sections/PortfolioSection.jsx`

### Add/modify plans
Edit directly in MySQL Workbench:
```sql
USE nexus_db;
INSERT INTO plans (id, name, name_ar, description, description_ar, features, annual_price)
VALUES (UUID(), 'Custom', 'مخصص', 'Custom plan', 'خطة مخصصة', JSON_ARRAY('Feature 1'), 1499.00);
```

---

*Built with ❤️ — nexus Platform v1.0*
