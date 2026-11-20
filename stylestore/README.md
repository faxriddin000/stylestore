# 💎 STYLESTORE — Fashion E-commerce & Multi-Branch Retail Automation System

An enterprise-grade, fullstack fashion retail platform built with **Node.js, Express, MongoDB (Mongoose), React 18, TypeScript, Vite, and Tailwind CSS**.

STYLESTORE delivers a high-end luxury e-commerce experience for retail customers combined with an atomic, multi-branch inventory management and warehouse automation console for retail staff and executives.

---

## 🌟 Key System Capabilities

- **Atomic Stock Reservation & Zero Overselling:** Utilizes MongoDB atomic operations (`$inc`, compound unique indexes) to prevent race conditions during concurrent checkouts. Stock is reserved upon order placement, restored upon cancellation, and physically decremented upon delivery.
- **Strict Multi-Branch Isolation (RBAC):** Branch managers (`branch_admin`) have isolated visibility and control strictly confined to their branch orders, local stock, and inventory logs. Cross-branch operations are blocked at the database and middleware layers with HTTP 403 Forbidden.
- **Server-Authoritative Pricing & Promotions:** Client-side prices are completely untrusted. The backend recalculates item prices, verifies active scheduled discount campaigns (`percentage` / `fixed`), and calculates order totals server-side.
- **Minimalist Luxury Design Aesthetic:** Tailored monochrome and gold luxury palette (`#111111`, `#FFFFFF`, `#F8F8F8`, `#C5A46D`, `#333333`) across customer storefront and dark-mode executive dashboard.
- **Dynamic Variant Matrix:** Products support multi-dimensional variants (Color × Size × SKU) with per-branch stock allocation and automated low-stock warnings.
- **Production-Ready & Audited:** Verified with 66 automated tests covering the entire order lifecycle, cross-branch RBAC isolation, stock ledger audit trails, and zero mock data.

---

## 🏗️ Architecture & Monorepo Structure

```
stylestore/
├── package.json              # Monorepo orchestration scripts
├── .env.example              # Server environment template
├── .gitignore                # Global git ignore (secrets, build outputs)
│
├── server/                   # REST API & Database Services
│   ├── package.json          # Express, Mongoose, JWT, bcryptjs, Helmet, CORS
│   ├── seed.js               # Comprehensive realistic database seeder
│   ├── test_phase2.js        # 39 API & stock reservation unit tests
│   ├── test_phase5_audit.js  # 27 security, RBAC & cross-branch audit tests
│   └── src/
│       ├── server.js         # Express app entry, Helmet, CORS & SPA fallback
│       ├── config/           # MongoDB connection handler
│       ├── models/           # 9 Mongoose schemas with compound indexes
│       ├── middleware/       # JWT auth (`protect`), RBAC (`authorize`), errorHandler
│       ├── controllers/      # REST business logic & atomic stock controllers
│       └── routes/           # REST endpoints
│
└── client/                   # Single Page Application (SPA)
    ├── package.json          # React 18, TypeScript, Vite, Tailwind CSS, Recharts
    ├── vite.config.ts        # Vite configuration with `/api` reverse proxy
    ├── vercel.json           # Vercel SPA route rewrite rules
    ├── tailwind.config.js    # Custom luxury palette configuration
    └── src/
        ├── App.tsx           # React Router v6 route configuration
        ├── main.tsx          # App bootstrap
        ├── context/          # AuthContext, CartContext, FavoritesContext
        ├── services/         # Axios client with JWT interceptor & refresh loop
        ├── types/            # TypeScript interfaces for models & payloads
        ├── components/       # Storefront & Admin reusable components
        └── pages/            # Public storefront & `/admin/*` protected pages
```

---

## 🗄️ Database Schemas & Models (Mongoose)

STYLESTORE is architected around 9 normalized Mongoose models:

| # | Model | Key Fields & Types | Indexes & Constraints |
|---|---|---|---|
| 1 | **User** | `firstName`, `lastName`, `email`, `phone`, `password` (bcrypt), `role`, `branchId`, `isActive` | Unique on `email`; index on `role`, `branchId` |
| 2 | **Branch** | `name`, `address`, `phone`, `workingHours`, `managerId`, `isActive` | Unique on `name` |
| 3 | **Category** | `name`, `slug`, `image`, `isActive` | Unique on `slug` |
| 4 | **Product** | `name`, `slug`, `sku`, `brand`, `categoryId`, `gender`, `season`, `price`, `discountPrice`, `variants: [{ color, size, sku }]`, `isActive` | Unique on `slug`, `sku`; Compound index on `categoryId + gender + price` |
| 5 | **Inventory** | `productId`, `branchId`, `color`, `size`, `stock`, `reservedStock`, `lowStockThreshold` (default: 5) | **Compound unique index** on `productId + branchId + color + size` |
| 6 | **InventoryLog** | `productId`, `branchId`, `color`, `size`, `previousStock`, `change`, `newStock`, `reason`, `createdBy` | Index on `productId`, `branchId`, `reason`, `createdAt` |
| 7 | **Order** | `orderNumber`, `customerId`, `branchId`, `items: [{ productId, productName, color, size, quantity, price }]`, `subtotal`, `deliveryPrice`, `totalPrice`, `orderStatus`, `paymentStatus` | Unique on `orderNumber`; index on `customerId`, `branchId`, `orderStatus` |
| 8 | **Discount** | `title`, `type` (`percentage` \| `fixed`), `value`, `startDate`, `endDate`, `productIds`, `isActive` | Index on `isActive`, `startDate`, `endDate` |
| 9 | **Review** | `customerId`, `productId`, `rating` (1–5), `comment` | Index on `productId`, `rating` |

---

## 🔄 Atomic Stock Reservation Lifecycle

```
[ Customer Checkout ]
        │
        ▼
   POST /api/orders
        │
        ├─► 1. Verify product availability & active discount rules (Backend authoritative price)
        ├─► 2. Atomic Query: Inventory.findOneAndUpdate({ 
        │          productId, branchId, color, size, 
        │          $expr: { $gte: [{ $subtract: ["$stock", "$reservedStock"] }, requestedQty] }
        │      }, { $inc: { reservedStock: +requestedQty } })
        ├─► 3. Write audit record to InventoryLog: { reason: "order_reserved", change: +qty }
        │
        ├──► Status: "pending" ──► "confirmed" ──► "processing" ──► "shipped"
        │
        ├────────────────────────────────┬────────────────────────────────┐
        ▼                                                                 ▼
[ PATCH /api/orders/:id/cancel ]                        [ PATCH /api/orders/:id/status (delivered) ]
        │                                                                 │
        ├─► $inc: { reservedStock: -qty }                                 ├─► $inc: { stock: -qty, reservedStock: -qty }
        ├─► Available stock restored                                      ├─► Physical stock depleted permanently
        ├─► InventoryLog: { reason: "order_cancelled" }                   ├─► Set paymentStatus: "paid" (for COD / Cash)
        └─► orderStatus: "cancelled"                                      ├─► InventoryLog: { reason: "order_delivered" }
                                                                          └─► orderStatus: "delivered"
```

---

## 👥 Role-Based Access Control (RBAC) & Test Accounts

The seed script creates 4 pre-configured accounts spanning all access levels:

| Role | Email Address | Password | Assigned Branch | Access Level |
|---|---|---|---|---|
| **Super Admin** | `admin@stylestore.uz` | `Admin123!` | All Branches | Complete unrestricted executive access to all branches, reports, products, users, orders, and inventory |
| **Branch Admin** | `branch@stylestore.uz` | `Branch123!` | StyleStore Chilonzor | Management of orders, stock-in/out, inventory logs strictly isolated to Chilonzor branch |
| **Warehouse Manager** | `warehouse@stylestore.uz` | `Warehouse123!` | StyleStore Chilonzor | Inventory stock counting, stock-in, stock-out, threshold alerts; no order or customer modifications |
| **Customer** | `customer@stylestore.uz` | `Customer123!` | Public Storefront | Product browsing, real-time branch availability checks, ordering, profile, order history |

> [!NOTE]
> All login forms in `/client` intentionally initialize with empty input fields (`autoComplete="off"` on administrative portals) to adhere to security best practices.

---

## 🚀 Quickstart & Local Setup

### 1. Prerequisites
- **Node.js** >= 18.0.0
- **MongoDB** >= 6.0 (running locally on port `27017` or MongoDB Atlas URI)

### 2. Installation
Clone the repository and install dependencies across the monorepo:
```bash
git clone https://github.com/your-username/stylestore.git
cd stylestore
npm run install:all
```

### 3. Environment Configuration
Create the backend `.env` file in `/server`:
```bash
cp .env.example server/.env
```
Default configuration (`server/.env`):
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/stylestore
JWT_SECRET=stylestore_jwt_secret_super_secure_key_2026
JWT_EXPIRE=7d
JWT_REFRESH_SECRET=stylestore_jwt_refresh_secret_key_2026
JWT_REFRESH_EXPIRE=30d
CLIENT_URL=http://localhost:5173
```

### 4. Seed the Database
Populate 3 retail branches, 6 categories, 12 luxury products with full color/size variants, 207 inventory allocations, promotional discount campaigns, and the 4 role users:
```bash
npm run seed
```

### 5. Launch the Application
Run both backend API and frontend Vite dev server concurrently:
```bash
npm run dev
```
- **Customer Storefront:** [http://localhost:5173](http://localhost:5173)
- **Staff Admin Portal:** [http://localhost:5173/admin/login](http://localhost:5173/admin/login)
- **Backend REST API:** [http://localhost:5000/api/health](http://localhost:5000/api/health)

---

## 🧪 Automated Testing Suite

STYLESTORE includes two standalone automated test suites totaling **66 automated tests**:

```bash
# Run both test suites
npm test

# Or run individually:
cd server && node test_phase2.js        # 39 REST & stock tests
cd server && node test_phase5_audit.js   # 27 security & RBAC isolation tests
```

### Test Suite Summary:
1. `test_phase2.js` (39 Tests):
   - Health check & token authentication for all roles
   - Product catalog search, multi-filter, price sorting, and per-branch stock breakdown
   - Atomic order reservation and price-tampering resistance
   - Atomic oversell prevention (400 Bad Request on stock deficit)
   - Order delivery with physical stock decrement and COD auto-payment
   - Order cancellation with immediate stock restoration
   - Stock-In and Stock-Out operations with audit log entries
   - Analytics report aggregation (daily, branch, product summaries)
   - Product reviews submission and calculation
2. `test_phase5_audit.js` (27 Tests):
   - Multi-branch isolation verification:
     - Branch Admin A receives **403 Forbidden** on GET `/api/orders/:id` for Branch B
     - Branch Admin A receives **403 Forbidden** on PATCH `/api/orders/:id/status` for Branch B
     - Branch Admin A receives **403 Forbidden** on PATCH `/api/orders/:id/cancel` for Branch B
     - Branch Admin A receives **403 Forbidden** on POST `/api/inventory/stock-in` for Branch B
     - Branch Admin A receives **403 Forbidden** on POST `/api/inventory/stock-out` for Branch B
     - Branch Admin A order list contains **0** cross-branch orders
   - Customer privilege escalation barriers:
     - Customer receives **403 Forbidden** accessing administrative `/api/orders`, `/api/inventory`, `/api/customers`, `/api/reports/*`
   - Warehouse manager permission containment.

---

## 🌐 Production Deployment Setup

### Frontend Deployment (Vercel)
1. In the Vercel project dashboard, set **Root Directory** to `client`.
2. Build command: `npm run build` (output directory: `dist`).
3. Set Environment Variable:
   - `VITE_API_URL`: `https://your-api-domain.onrender.com/api`
4. The included `client/vercel.json` ensures client-side routing on page reloads:
   ```json
   {
     "rewrites": [
       { "source": "/(.*)", "destination": "/index.html" }
     ]
   }
   ```

### Backend Deployment (Render / Railway)
1. Set **Root Directory** to `server`.
2. Build command: `npm install`.
3. Start command: `node src/server.js`.
4. Set Environment Variables:
   - `NODE_ENV`: `production`
   - `MONGODB_URI`: `mongodb+srv://...` (MongoDB Atlas connection string)
   - `CLIENT_URL`: `https://your-client.vercel.app`
   - `JWT_SECRET`: Random 256-bit secret

---

## 🎯 Project Defense & Demonstration Checklist

Follow this sequence during project defense or live evaluation:

### 1. Public Customer Storefront Walkthrough
1. Navigate to `/` — Showcase the luxury hero banner, dynamic categories, new arrivals, and bestsellers fetched live from the API.
2. Navigate to `/catalog` — Apply multi-attribute filters: filter by category (*Jackets & Coats*), price range, color (*Black*), and size (*L*). Observe instantaneous filtered results.
3. Open a Product Details page (e.g. *Italian Wool Overcoat*):
   - Demonstrate the branch selector: selecting different branches updates real-time stock.
   - Demonstrate the interactive Color & Size picker: sizes that are out-of-stock in the selected branch are automatically disabled.
   - Add item to cart and proceed to `/cart`.
4. At `/checkout`:
   - Toggle between **Courier Delivery** and **Store Pickup** (with branch selector).
   - Place order with Cash on Delivery (COD).
   - Show the generated order confirmation screen with `ORD-2026-XXXX`.

### 2. Multi-Branch Admin & Isolation Demonstration
1. Open an incognito browser window and navigate to `/admin/login`.
2. Log in with Branch Admin credentials: `branch@stylestore.uz` / `Branch123!`.
3. Demonstrate that the top bar displays **Role: Branch Admin (StyleStore Chilonzor)**:
   - Navigate to `/admin/orders`: Observe that only Chilonzor branch orders appear.
   - Navigate to `/admin/inventory`: Observe that only Chilonzor branch inventory records and stock adjustment controls appear.
   - Show that no other branch data can be accessed or modified.
4. Log out and log in with Super Admin credentials: `admin@stylestore.uz` / `Admin123!`:
   - Navigate to `/admin`: Inspect the real-time KPI cards and interactive Recharts sales breakdown.
   - Navigate to `/admin/orders`: Demonstrate cross-branch order visibility and change an order status from *Pending* -> *Confirmed* -> *Delivered*.
   - Navigate to `/admin/reports`: Demonstrate the date-range sales analytics and click **Export CSV** to download live financial reports.

### 3. Automated Stock Audit Verification
1. Run `npm test` in the terminal to display all 66 passing test suites in front of the jury.
2. Highlight how atomic operations protect the store from overselling even during flash sales and high concurrency.

---

## 📄 License
This project is developed for educational and portfolio demonstration under the MIT License.
