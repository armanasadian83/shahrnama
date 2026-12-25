# Shahrnama

Persian billboard and straboard marketplace prototype. The Next.js site uses a separate NestJS API and PostgreSQL database.

## Run locally

Use Node.js 22.12 or later and a running PostgreSQL server. Run each set of commands from its indicated directory.

1. Copy the API template at backend/.env.example to backend/.env. Set DATABASE_URL and a unique ADMIN_EMAIL and ADMIN_PASSWORD.
2. Install, migrate, and seed the API from backend.

   ```sh
   npm ci
   npm run build
   npm run migrate
   npm run seed
   npm start
   ```

3. Install and start the frontend from the project root.

   ```sh
   npm ci
   npm run dev -- --hostname 127.0.0.1
   ```

The site runs at http://127.0.0.1:3000 and the admin dashboard is at http://127.0.0.1:3000/admin. Sign into the dashboard with the admin account seeded in step 2. Next.js proxies /api to the NestJS server at http://127.0.0.1:4195 by default. Set BACKEND_URL in the frontend environment if the API runs elsewhere.

## Inventory and review

- The API applies versioned SQL migrations in a transaction. The seed command adds sample listings and the initial admin account.
- Admins can view customers and admins, create and edit inventory, and review submitted listings on the dashboard map. Only published listings appear on the public homepage and map.
- Customers send new listings from the account dashboard. Submissions start in review until an admin publishes or rejects them.
- To use the local phone login, set DEMO_OTP_ENABLED=true for the development API and enter 123456. Production needs an SMS provider for phone sign-in. Admin login uses the separately seeded password.
- Checkout, payments, profile verification, and support are still prototype flows.
