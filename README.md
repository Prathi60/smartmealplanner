# 🍽️ Smart Meal Planner (Microservices Architecture)

## 📌 Project Overview

Smart Meal Planner is a full-stack microservices-based web application that helps users plan meals, manage grocery lists, and organize food preparation efficiently.

The system is built using **Node.js, Express, MongoDB, and React (Vite)** and follows a **Microservices Architecture** with an API Gateway.

---

## 🚀 Features

### 👤 User Features

* User Registration & Login (JWT Authentication)
* Add and View Meals
* Generate Grocery List
* Manage Meal Planning

### 🛒 Grocery Features

* Auto-generate grocery list from meals
* Track ingredients required

### 🍱 Meal Features

* Add meals with ingredients & instructions
* View all meals

### 🔐 Authentication

* Secure login using JWT
* Password hashing using bcrypt

### 🌐 Microservices

* Independent services for scalability:

  * User Service
  * Meal Service
  * Grocery Service
  * Notification Service (optional)

---

## 🏗️ Architecture

Frontend (React + Vite)
⬇
API Gateway (Port 5000)
⬇
Microservices:

* User Service (5001)
* Meal Service (5002)
* Grocery Service (5003)

---

## 🛠️ Tech Stack

### Frontend

* React.js (Vite)
* Axios
* CSS

### Backend
