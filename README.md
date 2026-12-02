# Keya Salon — Client (Next.js Frontend)

Frontend web application for **Keya Salon**, a role-based salon appointment booking platform built with Next.js, TypeScript, Tailwind CSS, Better Auth, and Stripe Checkout.

## Important Features

- **Public Storefront:** Salon-themed Home page (hero banner, featured active services, service categories, how-it-works section) and public Browse Services page with search by service name, category filtering, and sorting by price.
- **Better Auth Authentication:** Email/Password registration (enforcing strong password rules and optional profile image upload/URL) and Google OAuth login with immediate Navbar updates and role-based redirects.
- **Protected Service Details & Booking:** Authenticated customers can view full service details, inspect available predefined time slots for a date, and submit appointment requests. Admins and blocked users cannot book customer appointments.
- **Customer Dashboard:** Role-protected sidebar dashboard with Overview statistics, My Appointments (details modal, cancel pending requests, Pay Now via Stripe Checkout for confirmed appointments), and My Profile management.
- **Admin Dashboard:** Role-protected sidebar dashboard with Overview metrics, Manage Services (CRUD + activate/deactivate + ImgBB file upload), Manage Appointments (confirm pending, cancel pending/confirmed), Manage Users (view details, block/unblock customers), read-only Transactions table, and My Profile management.
- **Stripe Payment Result Pages:** Read-only Payment Success verification page and Payment Cancel page.

## Technology Stack

- Next.js (App Router) & React
- TypeScript
- Tailwind CSS
- Better Auth (MongoDB Adapter + Google OAuth)
- JWT Token Bridge (`jsonwebtoken`)
- Lucide React Icons & Sonner Toast Notifications

## Installation Instructions

1. Clone this repository:
   ```bash
   git clone https://github.com/tharimakeya-dev/keya-salon-frontend.git
   cd keya-salon-frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Copy `.env.example` to `.env.local` and fill in your credentials:
   ```bash
   cp .env.example .env.local
   ```

## Required Environment Variables

> Never commit `.env.local` or actual secret values to GitHub.

| Variable | Description |
| --- | --- |
| `NEXT_PUBLIC_APP_URL` | Public URL of the Next.js application (e.g. `http://localhost:3000`) |
| `BETTER_AUTH_URL` | Base URL used by Better Auth for OAuth callbacks |
| `NEXT_PUBLIC_API_URL` | Base URL of the Express backend API (e.g. `http://localhost:5000`) |
| `MONGODB_URI` | MongoDB connection string (must match the server database) |
| `BETTER_AUTH_SECRET` | Random secret string for Better Auth session signing |
| `JWT_SECRET` | Shared secret matching the backend server for signing Express Bearer JWTs |
| `GOOGLE_CLIENT_ID` | Google OAuth 2.0 Client ID |
| `GOOGLE_CLIENT_SECRET` | Google OAuth 2.0 Client Secret |

## How to Run Locally

1. Ensure the backend server (`keya-salon-backend`) is running (default `http://localhost:5000`).
2. Start the Next.js development server:
   ```bash
   npm run dev
   ```
3. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Links

- **Live Website:** https://keya-salon-frontend.vercel.app
- **Live Server API:** https://keya-salon-backend.vercel.app
- **Client Repository:** https://github.com/tharimakeya-dev/keya-salon-frontend
- **Server Repository:** https://github.com/tharimakeya-dev/keya-salon-backend
