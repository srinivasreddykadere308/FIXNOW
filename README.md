# FixNow 🛠️

**FixNow** is an AI-powered household repair and maintenance platform that connects customers with skilled service professionals [0.6.3]. Users can upload images or videos of household issues to automatically classify problems using AI, submit repair requests, and streamline technician allocation.

---

## ✨ Key Features

- **AI-Based Issue Classification:** Upload photos or videos of household issues to automatically categorize and diagnose repair needs.
- **Role-Based Dashboards:** Dedicated interfaces for customers to create and track repair requests, and for technicians/admins to manage service allocations.
- **RESTful API & Service Management:** Structured backend APIs for handling repair tickets, user addresses, and job workflows.
- **Secure Authentication:** Complete user registration, login, and password reset flows.

---

## 🧰 Tech Stack

- **Frontend (`client/`):** React, TypeScript, Vite 
- **Backend (`server/`):** Node.js, Express.js, TypeScript
- **Database & ORM:** PostgreSQL, Prisma ORM 

---

## 📂 Project Structure

```text
FIXNOW/
├── client/          # React + TypeScript frontend
│   └── src/pages/   # CustomerDashboard, CreateRepairRequest, AddAddress, Login, Register
└── server/          # Node.js + Express + TypeScript backend
    ├── prisma/      # PostgreSQL database schema and migrations
    └── src/         # Controllers, routes, middleware, and config
