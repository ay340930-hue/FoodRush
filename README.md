# 🍔 FoodRush – Food Delivery Web Application

**FoodRush** is a full-stack food delivery web application built to make discovering, comparing, and ordering food easier. Users can explore food items, compare restaurant options, manage their cart, and place orders through a simple and responsive interface.

🔗 **Live Demo:** [FoodRush Website](https://foodrush-frontend-aapv.onrender.com)

🔗 **Backend API:** [FoodRush API](https://foodrush-ox6i.onrender.com)

---

## 📌 Project Overview

FoodRush is developed using the MERN stack (MongoDB, Express.js, React.js, and Node.js).

The application provides separate functionality for customers, restaurants, and administrators, with authentication and backend APIs to manage the food delivery workflow.

## ✨ Features

### 👤 User Authentication
- User registration and login.
- Secure password hashing using bcrypt.
- JWT-based authentication.
- HTTP-only cookie-based authentication.
- Role-based access control.

### 🍕 Food Discovery
- Browse available food items.
- Explore restaurant and food information.
- View food details and prices.

### ⚖️ Food & Restaurant Comparison
- Compare food options across restaurants.
- View available restaurant and dish information.
- Make better food choices before ordering.

### 🛒 Shopping Cart
- Add food items to the cart.
- Manage selected items.
- View cart details and pricing.

### 📦 Order Management
- Proceed to checkout.
- Place food orders.
- View order information and order history.

### 🏪 Restaurant & Admin Functionality
- Role-based access for customers, restaurants, and administrators.
- Backend routes for managing application resources.

---

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| React.js | Frontend UI |
| Vite | Frontend development and build tool |
| Node.js | Backend runtime |
| Express.js | REST API development |
| MongoDB Atlas | Cloud database |
| Mongoose | Database modelling |
| JWT | Authentication |
| bcrypt | Password hashing |
| CSS | Styling |
| Git & GitHub | Version control |
| Render | Deployment |

---

## 📁 Project Structure

```text
FoodRush/
│
├── SRC/
│   ├── Controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── utils/
│   ├── server.js
│   └── package.json
│
├── foodrush-frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── index.html
│   └── package.json
│
└── README.md
```

---

## ⚙️ Installation & Setup

Follow these steps to run FoodRush locally.

### 1. Clone the Repository

```bash
git clone https://github.com/ay340930-hue/FoodRush.git
```

```bash
cd FoodRush
```

### 2. Backend Setup

Navigate to the backend directory:

```bash
cd SRC
```

Install dependencies:

```bash
npm install
```

Create a `.env` file inside the `SRC` folder and configure your environment variables:

```env
PORT=4000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_jwt_secret
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
```

Add any additional environment variables required by your configured services.

Start the backend:

```bash
npm start
```

If your project does not have a start script, use:

```bash
node server.js
```

Backend runs at:

`http://localhost:4000`

### 3. Frontend Setup

Open another terminal and navigate to the frontend directory:

```bash
cd foodrush-frontend
```

Install dependencies:

```bash
npm install
```

Create a `.env` file in the frontend directory if your API configuration uses environment variables:

```env
VITE_API_URL=http://localhost:4000
```

Start the frontend:

```bash
npm run dev
```

Frontend runs at:

`http://localhost:5173`

---

## 🔐 Security

FoodRush uses several security practices:

- Passwords are hashed using bcrypt before storage.
- JWT is used for user authentication.
- Authentication cookies are HTTP-only.
- Role-based middleware protects restricted routes.
- Environment variables are used for sensitive configuration.
- Credentials and secrets are not included in the source code.

**Never upload your `.env` files, database credentials, JWT secrets, or API keys to GitHub.**

---

## 🌐 Deployment

FoodRush is deployed using Render.

| Service | Deployment |
|---|---|
| Frontend | [Open FoodRush](https://foodrush-frontend-aapv.onrender.com) |
| Backend | [Open Backend API](https://foodrush-ox6i.onrender.com) |
| Source Code | [GitHub Repository](https://github.com/ay340930-hue/FoodRush) |

---

## 🚀 Future Improvements

- Real-time order tracking.
- Restaurant onboarding and management.
- Online payment integration.
- Customer reviews and ratings.
- Improved restaurant comparison.
- Order notifications.
- Enhanced mobile responsiveness.

---

## 🎯 Learning Outcomes

Building FoodRush helped me gain practical experience in:

- Full-stack web development using the MERN stack.
- Designing and integrating REST APIs.
- MongoDB database management.
- JWT authentication and authorization.
- React component-based development.
- Frontend and backend integration.
- Deploying full-stack applications.
- Debugging and solving real-world development problems.

---

## 👨‍💻 Developer

**Developed by:** [Anshika Yadav](https://github.com/ay340930-hue)

GitHub: [@ay340930-hue](https://github.com/ay340930-hue)

---

⭐ If you find this project interesting, consider giving the repository a star!

**FoodRush – Discover. Compare. Order. Enjoy! 🍔**
