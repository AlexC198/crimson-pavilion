# Crimson Pavilion — Fullstack (React + Node.js + Express + MongoDB)

Homework 4: REST API backend extension of the Crimson Pavilion restaurant app.

---

## Project Structure

```
crimson-pavilion-fullstack/
├── src/                    ← React frontend (Vite)
│   ├── App.jsx             ← Main app — fetches menu & places orders via API
│   ├── api.js              ← Centralised fetch helpers
│   ├── App.css / index.css / main.jsx
├── server/                 ← Node.js + Express backend
│   ├── index.js            ← Express server + all REST routes
│   ├── models.js           ← Mongoose schemas (MenuItem, Order)
│   ├── seed.js             ← One-time DB seed script
│   ├── package.json
│   └── .env.example
├── .env                    ← Frontend env (VITE_API_URL)
├── package.json
└── vite.config.js
```

---

## REST API Endpoints

### Menu
| Method | Route            | Description                             |
|--------|------------------|-----------------------------------------|
| GET    | /api/menu        | All available items grouped by category |
| GET    | /api/menu/flat   | All items as a flat array               |
| GET    | /api/menu/:id    | Single item by ID                       |
| POST   | /api/menu        | Create a new menu item                  |
| PUT    | /api/menu/:id    | Update a menu item                      |
| DELETE | /api/menu/:id    | Delete a menu item                      |

### Orders
| Method | Route                      | Description               |
|--------|----------------------------|---------------------------|
| GET    | /api/orders                | All orders (newest first) |
| GET    | /api/orders/:id            | Single order              |
| POST   | /api/orders                | Place a new order         |
| PATCH  | /api/orders/:id/status     | Update order status       |
| DELETE | /api/orders/:id            | Delete / cancel order     |

### Health
| Method | Route        | Description        |
|--------|--------------|--------------------|
| GET    | /api/health  | Server + DB status |

---

## Local Setup

### 1. MongoDB Atlas (free tier)
1. Go to mongodb.com/cloud/atlas and create a free cluster
2. Create a database user (username + password)
3. Whitelist your IP (or 0.0.0.0/0 for development)
4. Click Connect > Drivers and copy the connection string

### 2. Backend

```bash
cd server
cp .env.example .env
# Edit .env — paste your MongoDB URI
npm install
node seed.js        # Seeds the database with all 20 menu items (run ONCE)
npm start           # API starts at http://localhost:5000
```

### 3. Frontend

```bash
# From project root
npm install
npm run dev         # App starts at http://localhost:5173
```

The Vite dev server automatically proxies /api/* to localhost:5000.

---

## Deployment

### Backend to Render (free tier)
1. Push the server/ folder to GitHub
2. Create a Web Service on render.com
3. Set Root Directory: server
4. Build Command: npm install
5. Start Command: node index.js
6. Add env var: MONGODB_URI = your Atlas connection string
7. Note your deployed URL (e.g. https://crimson-pavilion-api.onrender.com)

### Frontend to Vercel
1. Edit .env in the project root:
   VITE_API_URL=https://crimson-pavilion-api.onrender.com
2. Push to GitHub, import on vercel.com
3. Add VITE_API_URL as an environment variable in Vercel dashboard
4. Deploy — Vercel auto-detects Vite

---

## CRUD Operations in the App

| Operation | Where it happens                   | Mongoose call                   |
|-----------|------------------------------------|---------------------------------|
| READ      | Menu section loads on page open    | MenuItem.find()                 |
| CREATE    | "Place Order" button in cart       | Order.create()                  |
| UPDATE    | PATCH /api/orders/:id/status       | Order.findByIdAndUpdate()       |
| DELETE    | DELETE /api/orders/:id             | Order.findByIdAndDelete()       |

Verify all operations in real time using MongoDB Atlas > Browse Collections.

---

## Tech Stack

- Frontend: React 19, Vite, Tailwind CSS
- Backend: Node.js, Express 4
- Database: MongoDB Atlas, Mongoose 8
- Hosting: Render (API), Vercel (frontend)
