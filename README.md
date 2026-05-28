# 🌾 Harvest — Farm Inventory Management

A full-stack inventory app for managing farm items, categories, and locations, built with **Express**, **PostgreSQL**, and **EJS**.

---

## Database Schema

```
categories     — Seeds, Livestock, Equipment, etc.
locations      — Fields, barns, storage units
suppliers      — Vendor contact info
items          — The actual inventory, linked to all three above
```

**Delete behavior:**
- Deleting a **category** → sets `items.category_id` to NULL (items become uncategorized)
- Deleting a **location** → sets `items.location_id` to NULL (items lose location)
- Deleting a **supplier** → sets `items.supplier_id` to NULL
- Deleting an **item** → permanently deleted

---

## Local Setup

### 1. Prerequisites
- Node.js 18+
- PostgreSQL running locally

### 2. Create the database
```bash
psql -U postgres -c "CREATE DATABASE farm_inventory;"
```

### 3. Configure environment
```bash
cp .env.example .env
# Edit .env and set your DATABASE_URL
```

### 4. Install dependencies
```bash
npm install
```

### 5. Initialize database (schema + seed data)
```bash
npm run db:init
```

### 6. Start the server
```bash
npm run dev   # with auto-reload
# or
npm start
```

Visit: http://localhost:3000

---

## Routes

| Method | Path | Action |
|--------|------|--------|
| GET | / | Dashboard |
| GET | /items | List items (with filters) |
| GET | /items/new | New item form |
| POST | /items | Create item |
| GET | /items/:id | View item |
| GET | /items/:id/edit | Edit form |
| PUT | /items/:id | Update item |
| DELETE | /items/:id | Delete item |
| GET | /categories | List categories |
| GET | /categories/:id | View category + items |
| POST | /categories | Create |
| PUT | /categories/:id | Update |
| DELETE | /categories/:id | Delete (items become uncategorized) |
| GET | /locations | List locations |
| GET | /locations/:id | View location + items |
| POST | /locations | Create |
| PUT | /locations/:id | Update |
| DELETE | /locations/:id | Delete (items lose location) |

---

## Deploy to Railway (recommended)

1. Push to GitHub
2. Create a new Railway project → Deploy from GitHub
3. Add a PostgreSQL plugin
4. Set `DATABASE_URL` env var (Railway provides this automatically)
5. Set start command: `npm start`
6. After deploy, run the seed: open Railway shell → `npm run db:init`

## Deploy to Render

1. Create a Web Service from your GitHub repo
2. Add a PostgreSQL database
3. Set `DATABASE_URL` in Environment Variables
4. Build command: `npm install`
5. Start command: `node app.js`
6. After deploy, use Render Shell → `npm run db:init`
