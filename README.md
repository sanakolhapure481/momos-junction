# 🥟 The Momos Junction — Web Application

**Tasty · Fresh · Healthy — Every Bite, Pure Delight**

A modern, responsive web application for **The Momos Junction**, a 100% pure vegetarian cafe located at **Kurbetti Food Court, Belgav Naka, Nippani** (Open 5:00 PM – 11:00 PM IST). Built with a luxury dark-and-gold aesthetic, full-screen visual storytelling, WhatsApp/UPI ordering, a customer FAQ assistant (**Momo Buddy**), and a role-protected Admin Dashboard.

---

## Live Links
* **Website:** `https://momos-junction-47d35.web.app`
* **Admin Panel:** `https://momos-junction-47d35.web.app/admin` *(restricted to authorized admin accounts)*

---

## Features

### Customer Experience
* **Luxury Dark & Gold UI:** Full-bleed vertical hero showcase with custom typography (`Gelasio`, `Montserrat`, `Inter`), smooth section transitions, and high-contrast responsive buttons.
* **Fully Responsive Design:** Optimized for mobile phones, tablets, and desktop screens with touch-friendly (`>= 44px`) tap targets and `100dvh` viewport handling.
* **Interactive Menu & Bag (`CartDrawer`):** Browse momos, sides, and drinks; select variants and quantities; add customization notes (spice level, extra chutney/mayo, no onion/garlic).
* **Flexible Ordering & Payments:**
  * **Pay at Stall / Cash** or **Zero-Fee UPI** (PhonePe, GPay, Paytm) with QR code display and UTR reference input.
  * Direct **WhatsApp Ordering** with or without signing in.
* **Momo Buddy Chatbot:** Built-in assistant answering common customer questions about the menu, prices, spice levels, timings, location, and payments.

### Admin & Security
* **Role-Based Access Control (RBAC):** Protected `/admin` route powered by Firebase Authentication and Firestore `users/{uid}` role verification (`role: "admin"`).
* **Order Management:** Authenticated admins can view incoming orders and update order status securely under Firestore rules.
* **Hidden Admin Route:** The admin panel is intentionally kept out of the public navigation bar for cleaner UX and security.

---

## Tech Stack

* **Frontend:** React, Vite
* **Styling:** Tailwind CSS, Custom CSS Design System (`src/index.css`)
* **Backend & Database:** Firebase Firestore
* **Authentication:** Firebase Authentication (Email/Password & Google Sign-In)
* **Hosting & Deployment:** Firebase Hosting

---

## Project Structure

```text
momos-junction/
├── public/
│   └── media/                  # Logos, stall visuals, food photos, and upi-qr.png
├── src/
│   ├── config/
│   │   └── business.js         # Business details & UPI ID configuration
│   ├── components/             # UI components (CartDrawer, Header, Momo Buddy, etc.)
│   ├── index.css               # Global theme tokens, dark-and-gold styles & responsive CSS
│   └── main.jsx                # React entry point
├── .env                        # Private Firebase environment variables (gitignored)
├── .gitignore                  # Excludes node_modules, dist, and .env files
├── firebase.json               # Firebase Hosting & SPA rewrite configuration
├── index.html                  # App metadata, viewport, theme-color & Google Fonts
├── package.json                # Dependencies and npm scripts
└── vite.config.js              # Vite configuration
