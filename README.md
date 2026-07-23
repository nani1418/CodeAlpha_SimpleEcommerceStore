# CodeAlpha_SimpleEcommerceStore 🛒

Full-Stack E-Commerce Web Application built for the **CodeAlpha Full Stack Development Internship Program**.

[![Node.js](https://img.shields.io/badge/Node.js-v24-green.svg)](https://nodejs.org/)
[![Express.js](https://img.shields.io/badge/Express.js-4.21-blue.svg)](https://expressjs.com/)
[![SQLite](https://img.shields.io/badge/Database-SQLite3-lightgrey.svg)](https://www.sqlite.org/)
[![License](https://img.shields.io/badge/License-ISC-blue.svg)]()

---

## 🌟 Overview & Key Features

This project is a complete, scalable full-stack e-commerce web application with interactive product catalog, shopping cart, user registration & login, multi-step checkout processing, and order history tracking.

- 🛍️ **Interactive Product Catalog**:
  - Filter products by category chips (Electronics, Audio & Sound, Fashion, Home & Office, Gaming).
  - Search bar with instant term filter.
  - Price slider ($50 - $1500) and multi-option sorting (Featured, Price Low->High, Price High->Low, Customer Rating, Newest).
  - Product detail quick view modal with multi-image gallery switcher, technical specs, and customer reviews.
- 🛒 **Dynamic Shopping Cart**:
  - Slide-over cart drawer.
  - Increment/decrement item quantities & remove items.
  - Promo code verification (`ALPHA10` for 10% discount).
  - Dynamic tax (8%) & free shipping threshold calculation ($150+).
  - Synchronized across browser sessions via `localStorage`.
- 🔐 **User Authentication**:
  - User registration & login using `bcryptjs` password hashing and `jsonwebtoken` (JWT).
  - Account profile state management and user order history dashboard.
- 💳 **Multi-Step Checkout & Order Processing**:
  - Step 1: Shipping Address & Contact information.
  - Step 2: Payment Selection (Credit Card, UPI/QR Code, Cash on Delivery).
  - Step 3: Server-side validation, stock decrement, and order confirmation receipt generation.
- 💬 **Product Reviews & Ratings System**:
  - Submit star ratings and customer reviews per product, automatically recalculating product average ratings.

---

## 🏗️ Technology Stack

- **Frontend**: HTML5, Modern CSS (Glassmorphism, Dark Theme, Google Fonts Inter & Outfit, Responsive Grid), Vanilla JavaScript (ES6+ SPA architecture).
- **Backend**: Node.js, Express.js REST API.
- **Database**: SQLite3 (`db/ecommerce.db`).
- **Security & Auth**: `bcryptjs` for password security, `jsonwebtoken` (JWT) for authentication guards.

---

## 🚀 Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) (v16+ recommended)
- [npm](https://www.npmjs.com/)

### Installation & Setup

1. **Clone the repository**:
   ```bash
   git clone https://github.com/YOUR_USERNAME/CodeAlpha_SimpleEcommerceStore.git
   cd CodeAlpha_SimpleEcommerceStore
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Initialize Database & Seed Products**:
   ```bash
   npm run seed
   ```

4. **Start the Server**:
   ```bash
   npm start
   ```

5. **Access the Web Application**:
   Open your browser and visit `http://localhost:3000`.

---

## 🔑 Demo Account Credentials

- **Email**: `demo@codealpha.com`
- **Password**: `password123`
- **Promo Code**: `ALPHA10` (10% Discount)

---

## 🧪 Automated Testing

Run the automated backend & API test suite:
```bash
npm run test-api
```

---

## 📁 Repository Directory Structure

```
CodeAlpha_SimpleEcommerceStore/
├── server.js                  # Main Express application entrypoint
├── package.json               # Dependencies & scripts
├── test-api.js                # Automated REST API verification suite
├── db/
│   ├── index.js               # SQLite connection & query helpers
│   ├── init.js                # Table schema creation
│   └── seed.js                # Product catalog seed generator (16 items)
├── routes/
│   ├── authRoutes.js          # Registration, login, profile routes
│   ├── productRoutes.js       # Catalog, search, filters, reviews routes
│   └── orderRoutes.js         # Order creation & history routes
├── middleware/
│   └── authMiddleware.js      # JWT authentication middleware
└── public/                    # Frontend static assets
    ├── index.html             # Single-page layout
    ├── styles.css             # Glassmorphism design system
    └── app.js                 # Frontend SPA state & API controller
```

---

## 📜 CodeAlpha Task Submission Guidelines

1. Repository Name: `CodeAlpha_SimpleEcommerceStore`
2. LinkedIn Tag: `@CodeAlpha`
3. Submission Form: Submit repository link and video explanation.
