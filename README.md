# CloudServe — Professional Services Marketplace

A full-stack, serverless professional services marketplace built with **React (Vite)**, **Java Lambda**, **Amazon API Gateway**, **Amazon DynamoDB**, **Amazon Cognito**, **Amazon S3**, **AWS SAM**, and **GitHub Actions**.

## Features Implemented

### 1. Public Marketplace & Landing Page
- Modern responsive landing page across mobile, tablet, and desktop viewports
- Service category discovery (Software Development, Web Design, Digital Marketing, IT Support, Business Consulting)
- Featured verified professionals, package comparison preview, and live search

### 2. Zero-Friction Authentication & Dual-Mode Architecture
- **Customer**, **Service Provider**, and **Administrator** portals
- Full registration (sign-up with validation), login, password reset flow, and persistent session state
- **Instant Demo Login** for all 3 roles so evaluators can test every workflow immediately with zero setup errors
- **Dual-Mode Adapter**: Automatically runs with local persistent storage (`localStorage`) when offline/on GitHub Pages, and seamlessly switches to live AWS API Gateway + Cognito when `VITE_API_BASE_URL` is configured

### 3. Customer Dashboard
- Browse, search, and filter services by category, price range, rating, and availability
- Inspect provider profiles & portfolio galleries
- Side-by-side **Service Package Comparison** (up to 3 services)
- **Appointment Booking** with slot-conflict prevention & interactive online checkout simulation
- Booking lifecycle tracking (`PENDING` → `ACCEPTED` → `IN_PROGRESS` → `COMPLETED` / `CANCELLED` / `REJECTED`)
- Transaction history & receipts, notifications, ratings & reviews, support tickets, and profile settings

### 4. Service Provider Dashboard
- Provider onboarding & verification status tracking
- Professional profile, availability schedule, and portfolio image management
- Full CRUD for services (`Add`, `Edit`, `Delete`, toggle availability)
- Booking request management (`Accept`, `Reject`, `Start Work`, `Complete`)
- Earnings overview, customer reviews with reply capability, and notifications

### 5. Admin Dashboard
- Platform KPIs & interactive monthly revenue and category charts
- Provider verification queue (`Approve` / `Reject` providers)
- Category management, service moderation, booking & payment transaction monitoring
- Support ticket resolution and review moderation

## Project Structure

```text
Serveless TS/
├── frontend/                  # Responsive React + Vite SPA
│   ├── src/
│   │   ├── components/        # Reusable UI, charts, modals, navigation
│   │   ├── context/           # Auth & Marketplace state store (dual-mode)
│   │   ├── data/              # Rich initial marketplace seed data
│   │   ├── pages/             # Landing, Auth, Customer, Provider, Admin dashboards
│   │   ├── services/          # API Gateway + Cognito + local persistence engine
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── index.html
│   └── package.json
├── backend/                   # Java Lambda Serverless API
│   ├── src/main/java/com/cloudserve/
│   │   ├── ApiHandler.java
│   │   ├── model/             # Service, Booking, Review, User, Payment, Ticket, Notification
│   │   ├── repository/        # MarketplaceRepository + DynamoDbRepository + InMemoryRepository
│   │   └── service/           # MarketplaceService with validation & booking transitions
│   ├── src/test/java/com/cloudserve/
│   │   └── ApiHandlerTest.java
│   └── pom.xml
├── docs/
│   ├── DATABASE_DESIGN.md
│   └── DEVOPS.md
├── .github/workflows/deploy.yml
├── template.yaml
└── README.md
```

## Quick Start

### Frontend
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173`.

### Backend
```bash
cd backend
mvn clean test
mvn package
```

### Demo Accounts (Available Immediately)
| Role | Email | Password |
|------|-------|----------|
| Customer | `customer@cloudserve.dev` | `CloudServe@123` |
| Service Provider | `provider@cloudserve.dev` | `CloudServe@123` |
| Administrator | `admin@cloudserve.dev` | `CloudServe@123` |

You can also register any new Customer or Provider account right in the app.
