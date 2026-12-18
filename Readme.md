# DropLive

**Real-Time File Sharing Application**

DropLive is a full-stack web application that allows users to upload, manage, and share files with real-time updates.

## Features

- Upload images and PDF files using Multer and Cloudinary.
- Store file information in MongoDB.
- View, update, and delete uploaded files.
- Like files with real-time synchronization.
- Live online users counter using Socket.IO.
- Email notifications using Resend.
- Daily inspirational quotes using Axios and DummyJSON API.
- Error monitoring with Sentry.
- Responsive React user interface.

## Tech Stack

**Frontend:** React, Vite, JavaScript, CSS

**Backend:** Node.js, Express.js

**Database:** MongoDB, Mongoose

**File Storage:** Cloudinary

**Real-Time Communication:** Socket.IO

**Integrations:** Resend, Axios, Sentry

## Project Structure

- `client/` – React frontend.
- `src/` – Backend models, controllers, routes, services, and configuration.
- `public/` – Backend server entry point and static files.
- `instrument.js` – Sentry initialization.

## Getting Started

1. Clone the repository.
2. Install backend dependencies using `npm install`.
3. Install frontend dependencies inside the `client` folder using `npm install`.
4. Configure your environment variables in a `.env` file.
5. Start the backend and frontend development servers.