# Airline Booking System - Comprehensive Project Documentation

## 1. Executive Summary
The Airline Booking System is a full-stack, enterprise-grade web application designed to facilitate online flight reservations, automated ticket generation, payment processing, and administrative flight management. It leverages a modern JavaScript-based tech stack, providing a scalable and responsive experience for both end-users and administrators.

## 2. System Architecture
The application follows a standard Data-driven Client-Server architectural pattern.
- **Frontend (Client-Tier)**: Developed with React.js using Vite, serving as the user interface for passengers and administrators. It communicates with the backend via RESTful APIs and real-time WebSockets.
- **Backend (Server-Tier)**: Developed with Node.js and Express.js. It handles business logic, security, payment mock-processing, and database transactions.
- **Database (Data-Tier)**: Relational Data Base Management System (PostgreSQL) is utilized to ensure ACID compliance for booking and seat reservations.

## 3. Technology Stack
### 3.1 Frontend
- **Framework**: React 18
- **Build Tool**: Vite
- **Styling**: Tailwind CSS, Radix UI Primitives (shadcn/ui), Framer Motion (for animations)
- **Routing**: React Router DOM (v6)
- **Form Management & Validation**: React Hook Form, Zod
- **API Communication**: Axios, Socket.io-client
- **Date Handling**: date-fns, react-day-picker

### 3.2 Backend
- **Runtime Environment**: Node.js
- **Web Framework**: Express.js
- **Database**: PostgreSQL (pg)
- **Authentication/Security**: JSON Web Tokens (JWT), bcryptjs (password hashing), Helmet (HTTP headers security), Express-Rate-Limit
- **Real-Time Communication**: Socket.io
- **PDF Generation**: PDFKit (for generating e-tickets)
- **Email Service**: Nodemailer (for booking confirmations)
- **Utility**: QR Code extraction (`qrcode`)

## 4. Module Details 

### 4.1 Frontend Modules
The frontend application comprises multiple dynamic pages to provide a structured user flow:
- **`HomePage` (`/`)**: Landing page displaying search components and promotional content.
- **Authentication Pages (`/login`, `/register`, `/admin/login`)**: Secure gateways for passenger and administrative access.
- **`DashboardPage` (`/dashboard`)**: User portal displaying booking history and profile details.
- **`BookingPage` (`/booking/:flightId`)**: Passenger detail entry and seat selection.
- **`PaymentPage` (`/payment/:bookingId`)**: Payment gateway mock integration.
- **`TicketPage` (`/ticket/:bookingId`)**: Displays the generated boarding pass with QR code integration. Publicly viewable link for sharing.
- **`AdminDashboard` (`/admin`)**: Protected route for system managers to add/edit flights, manage bookings, and view system analytics.
- **`AdminVerifyTicket` (`/admin/verify`)**: Endpoint for ticket validation by administrative staff using QR/Ticket-ID algorithms.

### 4.2 Backend API Services
The Express application is strictly modular, dividing responsibilities among separated route files and controllers:
- **Auth Routes (`/api/auth`)**: Login, registration, and token validation.
- **User Routes (`/api/users`)**: Profile data manipulation.
- **Flight Routes (`/api/flights`)**: CRUD operations for flights (creation, scheduling, pricing).
- **Booking & Passenger Routes (`/api/bookings`, `/api/passengers`)**: Handles reservation state machines, calculating prices, and associating passengers.
- **Payment Routes (`/api/payments`)**: Secures transaction handling.
- **Seat Routes (`/api/seats`)**: Concurrent seat reservation handling to prevent double-booking.
- **Ticket Routes (`/api/tickets`)**: Dynamic PDF and QR code ticket generation using PDFKit.
- **Admin Routes (`/api/admin`)**: Master-level actions overriding standard user restrictions.

## 5. Database Schema
The database uses a robust PostgreSQL relational setup to maintain integrity across operations. Key entities include:

```mermaid
erDiagram
    users ||--o{ bookings : "makes"
    flights ||--o{ bookings : "has"
    bookings ||--o{ passengers : "includes"
    bookings ||--o{ payments : "paid_via"
    flights ||--o{ seats : "contains"
    bookings ||--o| seats : "reserves"

    users {
        int id PK
        string name
        string email UK
        string password
        string role
    }
    flights {
        int id PK
        string airline
        string departure_city
        string arrival_city
        datetime departure_time
        datetime arrival_time
        int economy_seats
        int business_seats
    }
    bookings {
        int id PK
        int user_id FK
        int flight_id FK
        decimal total_price
        string status
    }
    passengers {
        int id PK
        int booking_id FK
        string name
        string email
    }
    payments {
        int id PK
        int booking_id FK
        decimal amount
        string status
    }
    seats {
        int id PK
        int flight_id FK
        int booking_id FK
        string seat_number
        boolean is_occupied
    }
```

- **`users`**: `id`, `name`, `email` (UNIQUE), `password`, `role` (Admin/User), `created_at`.
- **`flights`**: `id`, `airline`, `departure_city`, `arrival_city`, `departure_time`, `arrival_time`, pricing columns (economy/business), seat capacities.
- **`bookings`**: `id`, `user_id` (FK), `flight_id` (FK), `total_price`, `cabin_class`, `status` (pending/confirmed/cancelled).
- **`passengers`**: `id`, `booking_id` (FK), `name`, `email`. One booking can have multiple passengers.
- **`payments`**: `id`, `booking_id` (FK), `amount`, `payment_method`, `status`, `transaction_id`.
- **`seats`**: `id`, `flight_id` (FK), `seat_number`, `is_occupied`, `seat_class`, `booking_id` (FK). Uses a composite unique constraint on `flight_id` and `seat_number`.

## 6. Implementation of Key Features
1. **Concurrency Control**: Implements database locks and transaction strategies (likely via ACID properties) to prevent race conditions during seat booking. Socket.io is used to broadcast real-time seat availability to connected clients.
2. **Security Infrastructure**: Password hashing via Bcrypt prevents leakages. JWT ensures stateless yet secure session management. Helmet protects against common web vulnerabilities, and Rate Limiting prevents brute-force attacks on the APIs.
3. **Automated Documentation & E-Tickets**: PDFKit draws out professional flight layouts combined with generated QR Codes indicating verifiable ticket references.

### 6.1 Role-Based Action Flow
The system enforces strict role-based access control (RBAC), differentiating between standard Users and Administrators:

```mermaid
flowchart TD
    User([Standard User]) --> |Search| F[Flights]
    User --> |Can Create| B[Bookings]
    User --> |Can View/Manage| OP[Own Profile / Bookings]
    User --> |Generate| T[Tickets & Boarding Passes]

    Admin([Administrator]) --> |Manage CRUD| F
    Admin --> |Manage CRUD| A[Airports / Fleet]
    Admin --> |View & Override| B
    Admin --> |Scan & Verify| T
    Admin --> |Manage Status| U[All Users]
    Admin --> |View Metrics| D[System Dashboard]
```

## 7. Deployment & Setup Instructions

### 7.1 Prerequisites
- Node.js (v18 or higher)
- PostgreSQL (v13 or higher)
- Git

### 7.2 Local Setup
1. **Clone the Repository**: Ensure you have both `frontend` and `backend` folders locally.
2. **Database Initialization**: 
    - Create a PostgreSQL database (e.g., `airline_db`).
    - Run `airline_booking_db.sql` from the repository root on PostgreSQL to create the tables.
    - The SQL script adds reference airports, airlines, aircraft, and ten upcoming demo flights. These are sample schedules, not real services.
3. **Backend Environment Configuration**:
    - Inside `/backend`, create a `.env` file containing:
      ```
      PORT=5000
      DATABASE_URL=postgres://user:password@localhost:5432/airline_db
      JWT_SECRET=your_jwt_secret
      CORS_ORIGIN=http://localhost:5173
      SMTP_HOST=... (email configuration for nodemailer)
      ```
4. **Install Dependencies & Start**:
    - **Backend**: 
      ```bash
      cd backend
      npm install
      npm run dev
      ```
    - **Frontend**:
      ```bash
      cd frontend
      npm install
      npm run dev
      ```
5. **Access Application**: Navigate to `http://localhost:5173` (default Vite port) in your browser. Complete REST APIs run successfully on `http://localhost:5000`.

### 7.3 Deploy to Vercel and Render

The frontend is a static Vite app for Vercel. The Express API and PostgreSQL database run on Render.

#### Deploy the API and database on Render

1. Create a PostgreSQL database in Render, or use an existing PostgreSQL database. Choose a region near the API service. Render's free PostgreSQL databases expire after 30 days; use a paid database or another durable PostgreSQL provider if you need persistent production data.
2. In Render, create a Blueprint from this repository and select the root `render.yaml`. The Blueprint creates the API web service. Set its `DATABASE_URL` environment variable to the database's **internal** connection URL when the database is on Render. For Supabase, use the **Session Pooler** connection URL; its direct database endpoint may require IPv6, which some hosts cannot reach.
3. Before deploying, initialize the database once from a local checkout, using the database's external or pooler connection URL:

   ```bash
   cd backend
   npm ci
   NODE_ENV=production DATABASE_URL='your-external-postgres-url' npm run db:setup
   ```

   The SQL script drops and recreates the application's tables. Run it only against a new, empty database; it will permanently delete existing data in those tables. Do not configure it as an automatic deploy or migration command.
4. Confirm the Render service is healthy at `https://<your-api-service>.onrender.com/api/health`. Render generates `JWT_SECRET` for the API automatically.

#### Deploy the frontend on Vercel

1. Import the same GitHub repository as a Vercel project.
2. Set **Root Directory** to `frontend`. Use the Vite framework preset, build command `npm run build`, and output directory `dist`.
3. Add the environment variable `VITE_API_URL` with the API URL ending in `/api`, for example `https://<your-api-service>.onrender.com/api`. Set it for Production and Preview if you use both, then deploy or redeploy. Vite embeds this value into the frontend at build time.
4. Copy the Vercel production domain (for example, `https://<your-project>.vercel.app`) into the Render API service's `CORS_ORIGIN` environment variable. Multiple allowed origins can be comma-separated. Save and redeploy the API. Add any Vercel preview/custom domains here too if they should be allowed.

#### Initialize the application

- Register an account through the deployed frontend. To enable administration, connect to the database and promote only your own registered account:

  ```sql
  UPDATE users SET role = 'admin' WHERE email = 'your-registration-email';
  ```

- Sign in again after promotion to manage the ten demo flights in the admin dashboard. Demo schedules are generated relative to the date the schema is initialized and are not real airline schedules.
- Configure email-related environment variables on Render only if you intend to use email delivery. Never put database credentials, `JWT_SECRET`, or other private values in Vercel `VITE_` variables.

The Render free web service can spin down when idle, so the first request may take about a minute. Vercel's SPA rewrite is configured in `frontend/vercel.json` so direct links and page refreshes work.

## 8. Conclusion
The Airline Booking System is a strong template for real-world enterprise projects, delivering highly sought-after system designs encompassing concurrent database modifications, responsive interfaces, secure APIs, and real-time connectivity natively constructed over Node.js and React.
