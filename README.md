# Vibely — Social Chat & Calling Application

A full-stack **Calling / Social Media / Dating** web application inspired by [WibeChat](https://wibechat.com/), featuring JWT authentication, user profile management, real-time 1-to-1 messaging, online/offline presence, and 1-to-1 audio & video calling.

## Core Features

- **User Authentication & Profile Management**
  - User registration and login with JWT (`accessToken` + `refreshToken`) and `bcryptjs` password hashing.
  - Profile creation and editing (display name, username, photo upload, bio, age, gender, looking for, location, interests) and password updates.
  - People discovery page with search, intent filters, and live online/offline status.
- **Real-Time 1-to-1 Chat**
  - Live 1-to-1 messaging and typing indicators powered by **Socket.IO**.
  - Persistent message history stored in **MongoDB** (`GET /api/messages/:userId`).
  - Real-time online/offline status updates.
- **1-to-1 Audio & Video Calling**
  - Powered by **WibeChat SDK (`@wibechat/react`)** (`WibeChatProvider`, `useCallToken`, `CallRoom`) combined with Socket.IO call signaling.
  - Outgoing call screen with cancel, incoming call modal with **Accept / Reject**, and WhatsApp-style call history logs inside the chat timeline.

## Tech Stack

- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS v4, React Router, Axios, Socket.IO Client, `@wibechat/react`, Lucide Icons
- **Backend**: Node.js, Express 5, TypeScript, MongoDB & Mongoose, Socket.IO, JSON Web Tokens (`jsonwebtoken`), `bcryptjs`

## AI Development Tools Used

- **Antigravity (AI Coding Assistant)**: Used for full-stack architecture design, TypeScript backend scaffolding (auth, profile, message history, Socket.IO signaling), React + Tailwind UI implementation, WibeChat SDK integration, and build/endpoint verification.

## Local Setup & Running

### Prerequisites
- Node.js (v18+)
- MongoDB running locally (`mongodb://127.0.0.1:27017`)
- A WibeChat API key from [developer.wibechat.com](https://developer.wibechat.com/)

### 1. Backend
```bash
cd backend
npm install
# Configure backend/.env (PORT, MONGO_URI, JWT_SECRET, JWT_REFRESH_SECRET, CLIENT_URL)
npm run dev
```
Backend runs at `http://localhost:5000`.

### 2. Frontend
```bash
cd frontend
npm install
# Configure frontend/.env:
# VITE_API_URL=http://localhost:5000/api
# VITE_WIBECHAT_API_KEY=wb_chat_your_api_key_here
npm run dev
```
Frontend runs at `http://localhost:5173`.
