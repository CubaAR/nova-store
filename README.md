# Nova Store

Full-stack electronics e-commerce web application featuring a product catalog with search and multi-facet filtering, product detail pages, shopping cart with coupon validation, JWT authentication, and order history.

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 19 + Vite + Bootstrap 5 + Axios |
| **Backend** | Node.js + Express + mysql2 |
| **Database** | MySQL 8+ |
| **Auth & Security** | JWT + bcryptjs |

## Project Structure

```text
nova-store/
├── database/
│   └── schema.sql          # MySQL schema, 14 seeded products, and demo user
├── server/
│   ├── middleware/
│   │   └── auth.js         # JWT verification middleware
│   ├── routes/
│   │   ├── auth.js         # Register, login, and current user routes
│   │   ├── orders.js       # Order creation, order history, and coupon validation
│   │   └── products.js     # Product listing, filtering, pagination, and detail
│   ├── .env.example        # Sample backend environment variables
│   ├── db.js               # MySQL connection pool (supports DB_* and Railway MYSQL*)
│   ├── package.json
│   └── server.js           # Express app entry point
└── client/
    ├── public/images/      # Category & product SVG illustrations
    ├── src/
    │   ├── components/     # Navbar, ProductCard, CheckoutModal, ProtectedRoute
    │   ├── context/        # AuthContext & CartContext
    │   ├── pages/          # Home, Shop, ProductDetail, Cart, Auth, Orders
    │   ├── api.js          # Configured Axios instance
    │   ├── App.jsx         # Client routes
    │   └── main.jsx        # Application bootstrap
    ├── .env.example        # Sample frontend environment variables
    ├── package.json
    └── vercel.json         # SPA rewrite rules for Vercel
```

## Local Setup

### 1. Database Setup

Import `database/schema.sql` into your local MySQL 8+ server to create the `nova_store` database, tables, demo user, and 14 products:

```bash
mysql -u root -p < database/schema.sql
```

### 2. Backend Setup (`server/`)

Install dependencies:

```bash
cd server
npm install
```

Create `server/.env` (you can copy `server/.env.example`) and configure the following environment variables:

| Variable | Description | Local Example |
| --- | --- | --- |
| `PORT` | Port for the Express server | `5000` |
| `DB_HOST` | MySQL host | `localhost` |
| `DB_PORT` | MySQL port | `3306` |
| `DB_USER` | MySQL username | `root` |
| `DB_PASSWORD` | MySQL password | `your_mysql_password` |
| `DB_NAME` | MySQL database name | `nova_store` |
| `JWT_SECRET` | Secret key used to sign JWT tokens | `replace_with_a_long_random_secret` |
| `CLIENT_URL` | Allowed CORS origin for the frontend | `http://localhost:5173` |

> **Note on Railway `MYSQL*` variable mapping:** When `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, or `DB_NAME` are unset, `server/db.js` automatically falls back to Railway's managed MySQL variables: `MYSQLHOST`, `MYSQLPORT`, `MYSQLUSER`, `MYSQLPASSWORD`, and `MYSQLDATABASE`.

Run the backend server:

```bash
# Development (with nodemon)
npm run dev

# Production
npm start
```

The API runs at `http://localhost:5000` (`GET /api/health` checks server and DB health).

### 3. Frontend Setup (`client/`)

Install dependencies:

```bash
cd client
npm install
```

Create `client/.env` (or copy `client/.env.example`):

```env
VITE_API_URL=http://localhost:5000/api
```

Run or build the frontend:

```bash
# Development server
npm run dev

# Production build
npm run build
```

## Demo Login & Coupon

- **Demo Account:** `test@nova.com` / `Test@123` (also accessible via the **Use Demo** button on the Auth page)
- **Coupon Code:** `SAVE5000` — flat ₹5,000 off on cart subtotals of ₹20,000 or more

## API Overview

| Method & Endpoint | Auth | Description |
| --- | --- | --- |
| `GET /api/health` | Public | Server & MySQL connectivity check |
| `GET /api/products` | Public | List products (`search`, `category`, `brand`, `minPrice`, `maxPrice`, `minRating`, `tag`, `sort`, `page`, `limit` up to `50`) |
| `GET /api/products/:id` | Public | Fetch single product details |
| `POST /api/auth/register` | Public | Create a user account and receive a JWT |
| `POST /api/auth/login` | Public | Authenticate user credentials and receive a JWT |
| `GET /api/auth/me` | Bearer JWT | Fetch the authenticated user profile |
| `POST /api/coupons/validate` | Public | Validate coupon code (`SAVE5000`) against cart subtotal |
| `POST /api/orders` | Bearer JWT | Create an order with shipping details and optional coupon |
| `GET /api/orders/my` | Bearer JWT | List orders and line items for the authenticated user |

## Deployment (Vercel + Railway)

### 1. Backend & MySQL on Railway

1. Create a new project on [Railway](https://railway.app/) and provision a **MySQL** database service.
2. Import `database/schema.sql` into the Railway MySQL instance using the connection URL or MySQL CLI.
3. Add a new service from this repository with **Root Directory** set to `server`.
4. Link/reference the Railway MySQL variables (`MYSQLHOST`, `MYSQLPORT`, `MYSQLUSER`, `MYSQLPASSWORD`, `MYSQLDATABASE`) or set `DB_*` explicitly, and configure:
   - `JWT_SECRET` — a strong random secret
   - `CLIENT_URL` — your deployed Vercel frontend URL (e.g. `https://nova-store.vercel.app`)
5. Railway will start the service with `npm start` (`node server.js`). Verify `/api/health` returns `{ "ok": true }`.

### 2. Frontend on Vercel

1. Import this repository into [Vercel](https://vercel.com/) with **Root Directory** set to `client`.
2. Add the environment variable:
   - `VITE_API_URL` = `https://<your-railway-backend-domain>/api`
3. Deploy. `client/vercel.json` automatically configures SPA rewrites (`/(.*) -> /index.html`) so client-side routes work on refresh.
