# Vibely --- Social Chat & Calling Application

A full-stack social communication application inspired by
[WibeChat](https://wibechat.com/). Vibely allows users to discover
people, manage profiles, exchange real-time messages, and make
one-to-one audio and video calls.

> **Assessment project:** Developed for the Calling / Social Media /
> Dating Application technical assessment.

## Live Demo

-   **URL:** https://vibely-social-chat-frontend.vercel.app/
-   **Source code:** https://github.com/sanitta2002/vibely-social-chat

## Features

### Authentication and profiles

-   User registration and login.
-   JWT authentication using access and refresh tokens.
-   Password hashing with `bcryptjs`.
-   Profile creation and editing.
-   Discover and search for other users.
-   Online/offline presence.

### Real-time chat

-   One-to-one messaging using Socket.IO.
-   Typing indicators.
-   Message history stored in MongoDB.
-   Live online/offline status updates.

### Audio and video calling

-   Wibe Chat React SDK (`@wibechat/react`) for calling.
-   Socket.IO for call signaling.
-   Incoming and outgoing call flows.
-   Accept, reject, and end call actions.
-   Call activity displayed in conversation history.

## Technology Stack

  Area                      Technologies
  ------------------------- -------------------------------------
  Frontend                  React 19, TypeScript, Vite
  Styling and UI            Tailwind CSS v4, Lucide React
  Routing and API           React Router, Axios
  Backend                   Node.js, Express 5, TypeScript
  Database                  MongoDB, Mongoose
  Authentication            JSON Web Tokens, bcryptjs
  Real-time communication   Socket.IO, Socket.IO Client
  Audio/video calling       Wibe Chat SDK (`@wibechat/react`)
  Deployment                Vercel (frontend), Render (backend)

## Application Architecture

``` text
                 React + TypeScript
                    Frontend
                       |
             REST API  |  Socket.IO
                       |
              Node.js + Express
                    Backend
                       |
                    Mongoose
                       |
                    MongoDB

          Audio / Video Calling
                       |
                 Wibe Chat SDK
```

-   The frontend communicates with the backend through REST API
    requests.
-   Socket.IO handles real-time chat events, presence, typing
    indicators, and call signaling.
-   The backend uses Mongoose to read and write application data in
    MongoDB.
-   Wibe Chat SDK provides audio/video calling functionality.

## AI Development Tool

**Antigravity (AI coding assistant)** was used during development to
assist with: - Full-stack project planning and architecture. - Backend
and frontend implementation. - TypeScript code generation and
debugging. - UI implementation. - Wibe Chat SDK integration support. -
Build and deployment troubleshooting.

## Getting Started Locally

### Prerequisites

-   Node.js 18 or later.
-   npm.
-   MongoDB (local installation or MongoDB Atlas).
-   A Wibe Chat API key from the [Wibe Chat Developer
    Portal](https://developer.wibechat.com/).

### 1. Clone the repository

``` bash
git clone https://github.com/sanitta2002/vibely-social-chat.git
cd vibely-social-chat
```

### 2. Configure and run the backend

``` bash
cd backend
npm install
```

Create `backend/.env` with the variables expected by the backend
configuration:

``` env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_ACCESS_SECRET=your_access_token_secret
JWT_REFRESH_SECRET=your_refresh_token_secret
CLIENT_URL=http://localhost:5173
```

Do not commit `.env` files or publish secret values.

Start the backend:

``` bash
npm run dev
```

Backend URL: `http://localhost:5000`.

### 3. Configure and run the frontend

Open another terminal:

``` bash
cd frontend
npm install
```

Create `frontend/.env`:

``` env
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
VITE_WIBECHAT_API_KEY=your_wibechat_api_key
```

Start the frontend:

``` bash
npm run dev
```

Frontend URL: `http://localhost:5173`.

### Environment variable notes

-   `VITE_API_URL` is the base URL for frontend REST API requests.
-   `VITE_SOCKET_URL` is the backend origin used by Socket.IO. Do not
    append `/api`.
-   `VITE_WIBECHAT_API_KEY` is the Wibe Chat SDK API key.
-   Backend variable names must match the validation/configuration in
    `backend/src/config/env.ts`.
-   Never commit real credentials, JWT secrets, or API keys to Git.

## Deployment

The current deployment uses: - **Frontend:** Vercel - **Backend:**
Render - **Database:** MongoDB (configure the production connection
string in Render environment variables)

Configure production environment variables in the hosting dashboards.
Set the backend's allowed client origin to the deployed frontend URL.

## Source Code

[GitHub repository --- Vibely Social
Chat](https://github.com/sanitta2002/vibely-social-chat)

## References

-   [WibeChat website](https://wibechat.com/)
-   [Wibe Chat Developer Documentation](https://developer.wibechat.com/)

## Notes

The live application depends on the correct configuration and
availability of the frontend, backend, database, and Wibe Chat service.
Test registration, login, profile updates, message delivery and history,
presence, and both calling flows in the deployed environment before
presenting the application as fully functional.