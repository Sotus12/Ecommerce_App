# 🛒 E-Commerce Microservices Application

<div align="center">

**A fully functional, containerized e-commerce platform built with a microservices architecture**

[![Node.js](https://img.shields.io/badge/Node.js-18+-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![MongoDB](https://img.shields.io/badge/MongoDB-6-47A248?style=for-the-badge&logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?style=for-the-badge&logo=docker&logoColor=white)](https://www.docker.com/)
[![Nginx](https://img.shields.io/badge/Nginx-Gateway-009639?style=for-the-badge&logo=nginx&logoColor=white)](https://nginx.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow?style=for-the-badge)](LICENSE)

</div>

---

## 📋 Table of Contents

- [Overview](#-overview)
- [Architecture](#-architecture)
- [Tech Stack](#-tech-stack)
- [Project Structure](#-project-structure)
- [Getting Started](#-getting-started)
- [API Reference](#-api-reference)
- [Environment Variables](#-environment-variables)
- [Contributing](#-contributing)
- [License](#-license)

---

## 🌟 Overview

This project is a **microservices-based e-commerce application** where each business capability is isolated into its own independently deployable service. The services communicate over HTTP through an **Nginx API Gateway**, and each service has its own dedicated **MongoDB** database, following the database-per-service pattern.

### Key Features

- 🔐 **User Authentication** — JWT-based registration & login
- 📦 **Product Catalog** — Browse, search, and manage products with inventory tracking
- 🛒 **Shopping Cart** — Persistent cart management per user
- 📋 **Order Management** — Full checkout flow with multi-service orchestration
- 💳 **Payment Processing** — Simulated payment gateway with order status updates
- 🔔 **Notifications** — Event-driven notifications on successful payments
- 🌐 **API Gateway** — Nginx reverse proxy for unified routing & static file serving
- 🐳 **Fully Containerized** — One-command deployment with Docker Compose
- 📊 **Health Monitoring** — Built-in health endpoints for every service

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        CLIENT (Browser)                      │
│                   Frontend (HTML/CSS/JS)                      │
└──────────────────────────┬───────────────────────────────────┘
                           │  HTTP :80
                           ▼
┌──────────────────────────────────────────────────────────────┐
│                    API GATEWAY (Nginx)                        │
│              Reverse Proxy & Static File Server               │
└──┬──────┬──────┬──────┬──────┬──────┬────────────────────────┘
   │      │      │      │      │      │
   ▼      ▼      ▼      ▼      ▼      ▼
┌──────┐┌──────┐┌──────┐┌──────┐┌──────┐┌──────┐
│ User ││ Prod ││ Cart ││Order ││ Pay  ││Notif │
│ :3001││ :3002││ :3004││:3003 ││:3005 ││:3006 │
└──┬───┘└──┬───┘└──┬───┘└──┬───┘└──┬───┘└──┬───┘
   │       │       │       │       │       │
   ▼       ▼       ▼       ▼       ▼       ▼
┌──────────────────────────────────────────────────────────────┐
│                     MongoDB (mongo:6)                         │
│  user_db │ product_db │ cart_db │ order_db │ pay_db │ notif_db│
└──────────────────────────────────────────────────────────────┘
```

Each microservice:
- Runs in its own **Docker container**
- Has its own **dedicated database**
- Exposes a **REST API** and a `/health` endpoint
- Is independently **scalable** and **deployable**

---

## 🛠️ Tech Stack

| Layer              | Technology                          |
|--------------------|-------------------------------------|
| **Frontend**       | HTML5, CSS3, Bootstrap 5, Vanilla JS |
| **Backend**        | Node.js, Express.js                 |
| **Database**       | MongoDB 6, Mongoose ODM             |
| **API Gateway**    | Nginx (reverse proxy)               |
| **Auth**           | JWT (JSON Web Tokens), bcrypt.js    |
| **Containerization** | Docker, Docker Compose            |

---

## 📁 Project Structure

```
ECOMMERCE-APP/
│
├── api-gateway/               # Nginx reverse proxy
│   ├── Dockerfile
│   └── default.conf           # Nginx routing configuration
│
├── frontend/                  # Client-side application
│   ├── index.html             # Main HTML page
│   ├── app.js                 # Application logic (SPA)
│   └── style.css              # Custom styles
│
├── user-service/              # User authentication & profiles
│   ├── Dockerfile
│   ├── server.js              # Express server + routes
│   ├── models/                # Mongoose schemas
│   └── package.json
│
├── product-service/           # Product catalog management
│   ├── Dockerfile
│   ├── server.js
│   ├── models/
│   └── package.json
│
├── cart-service/              # Shopping cart management
│   ├── Dockerfile
│   ├── server.js
│   ├── models/
│   └── package.json
│
├── order-service/             # Order processing & checkout
│   ├── Dockerfile
│   ├── server.js
│   ├── models/
│   └── package.json
│
├── payment-service/           # Payment processing (simulated)
│   ├── Dockerfile
│   ├── server.js
│   ├── models/
│   └── package.json
│
├── notification-service/      # Notification dispatch
│   ├── Dockerfile
│   ├── server.js
│   ├── models/
│   └── package.json
│
├── docker-compose.yml         # Multi-container orchestration
├── seed.js                    # Database seeding script
├── .env.example               # Environment variable template
├── .gitignore
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites

Ensure you have the following installed:

- [Docker](https://www.docker.com/get-started) (v20+)
- [Docker Compose](https://docs.docker.com/compose/install/) (v2+)
- [Node.js](https://nodejs.org/) (v18+, optional — only for seeding)

### Installation

1. **Clone the repository**

   ```bash
   git clone https://github.com/Sotus12/Ecommerce_App.git
   cd Ecommerce_App
   ```

2. **Set up environment variables** *(optional)*

   ```bash
   cp .env.example .env
   ```

   > The default values in `docker-compose.yml` work out of the box. The `.env` file is only needed if you want to customize ports or connection strings.

3. **Build and start all services**

   ```bash
   docker-compose up --build
   ```

   This will spin up:
   - 1 × MongoDB instance
   - 6 × Microservices (User, Product, Cart, Order, Payment, Notification)
   - 1 × Nginx API Gateway

4. **Access the application**

   Open your browser and navigate to:

   ```
   http://localhost
   ```

### 🌱 Seeding the Database

Populate the database with sample products:

```bash
# Make sure the containers are running first
node seed.js
```

This adds sample products (headphones, keyboard, etc.) to the product catalog.

### Stopping the Application

```bash
docker-compose down          # Stop and remove containers
docker-compose down -v       # Also remove volumes (database data)
```

---

## 🔌 API Reference

All API endpoints are accessible through the gateway on **port 80**.

### User Service — `/api/users/`

| Method | Endpoint              | Description          | Auth |
|--------|-----------------------|----------------------|------|
| POST   | `/api/users/register` | Register a new user  | ❌   |
| POST   | `/api/users/login`    | Login & get JWT      | ❌   |
| GET    | `/api/users/profile`  | Get user profile     | ✅   |
| GET    | `/api/users/health`   | Health check         | ❌   |

### Product Service — `/api/products/`

| Method | Endpoint              | Description           | Auth |
|--------|-----------------------|-----------------------|------|
| GET    | `/api/products/`      | List all products     | ❌   |
| GET    | `/api/products/:id`   | Get product details   | ❌   |
| POST   | `/api/products/`      | Create a product      | ❌   |
| GET    | `/api/products/health`| Health check          | ❌   |

### Cart Service — `/api/cart/`

| Method | Endpoint              | Description           | Auth |
|--------|-----------------------|-----------------------|------|
| GET    | `/api/cart/:userId`   | Get user's cart       | ❌   |
| POST   | `/api/cart/`          | Add item to cart      | ❌   |
| DELETE | `/api/cart/:userId`   | Clear user's cart     | ❌   |
| GET    | `/api/cart/health`    | Health check          | ❌   |

### Order Service — `/api/orders/`

| Method | Endpoint              | Description           | Auth |
|--------|-----------------------|-----------------------|------|
| POST   | `/api/orders/`        | Place an order        | ❌   |
| GET    | `/api/orders/:userId` | Get user's orders     | ❌   |
| GET    | `/api/orders/health`  | Health check          | ❌   |

### Payment Service — `/api/payments/`

| Method | Endpoint              | Description           | Auth |
|--------|-----------------------|-----------------------|------|
| POST   | `/api/payments/`      | Process a payment     | ❌   |
| GET    | `/api/payments/health`| Health check          | ❌   |

### Notification Service — `/api/notifications/`

| Method | Endpoint                    | Description            | Auth |
|--------|-----------------------------|------------------------|------|
| POST   | `/api/notifications/`       | Send a notification    | ❌   |
| GET    | `/api/notifications/health` | Health check           | ❌   |

---

## ⚙️ Environment Variables

See [`.env.example`](.env.example) for all available configuration options:

| Variable                 | Default                                | Description                    |
|--------------------------|----------------------------------------|--------------------------------|
| `PORT`                   | `80`                                   | API Gateway port               |
| `JWT_SECRET`             | `supersecretjwtkey`                    | Secret for JWT signing         |
| `MONGO_URI_USER`         | `mongodb://mongodb:27017/user_db`      | User service database URI      |
| `MONGO_URI_PRODUCT`      | `mongodb://mongodb:27017/product_db`   | Product service database URI   |
| `MONGO_URI_ORDER`        | `mongodb://mongodb:27017/order_db`     | Order service database URI     |
| `MONGO_URI_CART`         | `mongodb://mongodb:27017/cart_db`      | Cart service database URI      |
| `MONGO_URI_PAYMENT`      | `mongodb://mongodb:27017/payment_db`   | Payment service database URI   |
| `MONGO_URI_NOTIFICATION` | `mongodb://mongodb:27017/notification_db` | Notification service DB URI |

---

## 🤝 Contributing

Contributions are welcome! Here's how to get started:

1. **Fork** the repository
2. **Create** a feature branch (`git checkout -b feature/amazing-feature`)
3. **Commit** your changes (`git commit -m 'Add amazing feature'`)
4. **Push** to the branch (`git push origin feature/amazing-feature`)
5. **Open** a Pull Request

---

## 📝 License

This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.

---

<div align="center">

**Built with ❤️ using Microservices Architecture**

</div>
