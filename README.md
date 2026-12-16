
# Library & Book Rental Management System

A MERN-stack application for browsing a library catalog and renting books. Visitors can search and filter books, view availability, and maintain a guest cart. Registered users can manage a persistent cart, check out rentals, and view their orders.

## Features

- Account registration, login, and JWT-protected profile access.
- Book catalog search, category/format/availability filters, and pagination.
- Book details and cover image upload/retrieval through MongoDB GridFS.
- Guest cart storage in browser local storage and persistent carts for signed-in users.
- Rental checkout with stock checks, order creation, and a 14-day due date.
- Rental confirmation email support.
- User order history and order detail endpoints.

## Technology

- **Frontend:** React, Vite, React Router, Axios, Lucide React.
- **Backend:** Node.js, Express, Mongoose, MongoDB, JWT, bcryptjs, Multer, GridFS, Nodemailer.

## Project layout

```text
.
├── backend/
│   ├── config/          # MongoDB and GridFS setup
│   ├── controllers/     # API request handlers
│   ├── middleware/      # Authentication and upload middleware
│   ├── models/          # Mongoose models
│   ├── routes/          # Express API routes
│   ├── seeds/           # Demo book catalog
│   ├── utils/           # Email helper
│   ├── .env.example
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── styles/     # Page-specific stylesheets imported by main.jsx
│   │   ├── index.css   # Base, shared site, and home-page styles
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── .env.example
├── .gitignore
└── README.md
```

## Git ignore policy

The root `.gitignore` excludes dependency folders, local environment files, build output, logs, and common editor/operating-system files. The `.env.example` templates are intentionally kept in Git; keep real credentials in the ignored `.env` files.

## Requirements

- Node.js and npm.
- A MongoDB database. Checkout uses MongoDB transactions, so use MongoDB Atlas or a local MongoDB replica set; a standalone MongoDB server does not support this checkout transaction.

## Setup and run

1. From the repository root, create local environment files:

   ```powershell
   Copy-Item backend\.env.example backend\.env
   Copy-Item frontend\.env.example frontend\.env
   ```

2. Set the values in `backend\.env`:

   | Variable | Purpose |
   | --- | --- |
   | `PORT` | Backend port; defaults to `5000`. |
   | `MONGO_URI` | MongoDB connection string. |
   | `JWT_SECRET` | Secret used to sign and verify login tokens. |
   | `CLIENT_URL` | Frontend origin allowed by CORS; defaults to `http://localhost:5173`. |
   | `EMAIL_USER` | Gmail address used to send rental confirmations. |
   | `EMAIL_PASS` | Gmail app password. Configure both email values to enable confirmation emails. |

   Set `VITE_API_URL` in `frontend\.env` to the backend API base URL. For a local setup, use:

   ```text
   VITE_API_URL=http://localhost:5000/api
   ```

   Keep real credentials in local `.env` files; do not commit them.

3. Install dependencies and start the backend in one terminal:

   ```powershell
   cd backend
   npm install
   npm run dev
   ```

4. Start the frontend in a second terminal:

   ```powershell
   cd frontend
   npm install
   npm run dev
   ```

   Open the Vite URL printed in the terminal (usually `http://localhost:5173`). The backend health endpoint is `http://localhost:5000/` unless `PORT` is changed.

5. To insert or update the demo catalog, configure `backend\.env`, then run:

   ```powershell
   cd backend
   npm run seed:books
   ```

   The seed script upserts 20 demo books by title. Running it again updates those demo records.

## API overview

The API base URL is `http://localhost:5000/api` by default. Routes marked **JWT** require:

```http
Authorization: Bearer <token>
```

Register or log in to receive a token. Tokens expire after one hour.

| Method | Endpoint | Purpose | Auth |
| --- | --- | --- | --- |
| `POST` | `/auth/register` | Register with `name`, `email`, and `password`. | No |
| `POST` | `/auth/login` | Log in with `email` and `password`; returns a token. | No |
| `GET` | `/auth/profile` | Get the current user's profile. | JWT |
| `GET` | `/books` | Search and filter the catalog. | No |
| `GET` | `/books/:id` | Get one book. | No |
| `POST` | `/books` | Create a book. | No |
| `PUT` | `/books/:id` | Update a book. | No |
| `DELETE` | `/books/:id` | Delete a book. | No |
| `POST` | `/books/:id/cover` | Upload a cover as multipart form data with field `cover`. | No |
| `GET` | `/books/:id/cover` | Retrieve a book cover. | No |
| `GET` | `/cart` | Get the signed-in user's cart. | JWT |
| `POST` | `/cart` | Add a book using `bookId`, `format`, and optional `quantity`. | JWT |
| `PUT` | `/cart/:itemId` | Set a cart item's `quantity`. | JWT |
| `DELETE` | `/cart/:itemId` | Remove a cart item. | JWT |
| `POST` | `/orders/checkout` | Check out the current user's cart. | JWT |
| `GET` | `/orders/my-orders` | List the signed-in user's orders. | JWT |
| `GET` | `/orders/:orderId` | Get one of the signed-in user's orders. | JWT |

Book list query parameters:

- `search`: search title, author, or description.
- `category`: `Fiction`, `Non-Fiction`, `Academic`, or `Comics`.
- `format`: `Hardcover`, `Paperback`, or `E-Book`.
- `availability`: `all` or `available`.
- `page`: positive page number (default `1`).
- `limit`: page size from `1` to `100` (default `10`).

The list response includes `books`, `count` for the current page, `totalBooks`, `currentPage`, and `totalPages`.

Example: add a book to a signed-in user's cart:

```json
{
  "bookId": "BOOK_OBJECT_ID",
  "format": "Paperback",
  "quantity": 1
}
```

Use an available format for the selected book. Guest carts are stored in browser local storage and do not use the protected cart endpoints.

## Validation and tests

Run the frontend ESLint checks and production build from `frontend`:

```powershell
npm run lint
npm run build
```

The backend currently has no automated test script. For a basic backend check, start it and request `GET /`, which should return a JSON health message. API endpoints can also be exercised with Postman.
