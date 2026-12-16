# KAVTECH – Electronics & Gaming E-Commerce Platform

KAVTECH is a full-stack e-commerce web application developed as a B.Sc. IT minor project. It provides an online platform for exploring electronics and gaming products, managing shopping carts, and placing orders.

## Features

### Customer Features
- Browse electronics and gaming products.
- User registration and login.
- Add products to the shopping cart.
- Update cart quantities and remove items.
- Checkout and place orders.
- Cash on Delivery (COD) option.
- View account and order information.
- Contact form for customer queries.

### Admin Features
- Admin dashboard.
- Manage products.
- View and manage customer orders.
- Protected admin access.

## Technology Stack

| Category | Technologies |
|---|---|
| Frontend | HTML5, CSS3, JavaScript |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas, Mongoose |
| Authentication | JSON Web Token (JWT) |
| Password Security | bcryptjs |

## Project Structure

```text
KAVTECH/
│
├── config/
├── middleware/
├── models/
├── public/
│   └── assets/
│       └── products/
├── routes/
├── scripts/
│
├── .gitignore
├── package.json
├── package-lock.json
└── server.js
```

## Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/itankit2506-ak/KAVTECH.git
```

### 2. Open the Project Folder

```bash
cd KAVTECH
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env` file in the project root directory.

Add your MongoDB connection string and the other environment variables required by the application.

Never upload real credentials or secrets to GitHub.

### 5. Start the Development Server

```bash
npm run dev
```

The backend server runs on:

```text
http://localhost:5000
```

## Payment Information

The project currently supports Cash on Delivery (COD). Online payment gateway integration is not included.

## Future Enhancements

- Online payment gateway integration.
- AI-powered product recommendations.
- AI chatbot integration.
- Wishlist functionality.
- Order tracking.
- Email notifications.
- Product ratings and reviews.

## Project Information

**Project Name:** KAVTECH  
**Project Type:** B.Sc. IT Minor Project  
**Academic Year:** 2026–2027  
**University:** Sigma University, Vadodara, Gujarat, India.

## Contributors

- Kevin Parmar
- Ankit Raymal
- Vrund Patel

---

Developed as part of the Bachelor of Science in Information Technology (B.Sc. IT) minor project.