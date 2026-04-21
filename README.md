# Smart Job Application Tracker

A full-stack MERN productivity tool to manage job applications.

## Features
- Track job applications with status, priority, salary, notes
- Resume version management
- Interview scheduling with email reminders (24h before)
- AI cover letter generator (OpenAI GPT-4o-mini)
- Analytics dashboard with charts

## Tech Stack
- **MongoDB** + **Mongoose**
- **Express.js** + **Node.js**
- **React** (Vite) + **Tailwind CSS v4**
- **Chart.js** + **react-chartjs-2**
- **OpenAI API**

## Setup

### 1. Server
```bash
cd server
npm install
```

Edit `.env`:
```
PORT=5000
MONGO_URI=mongodb://localhost:27017/smart_job_tracker
JWT_SECRET=your_jwt_secret_here
OPENAI_API_KEY=your_openai_api_key_here
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_gmail_app_password
CLIENT_URL=http://localhost:5173
```

```bash
npm run dev
```

### 2. Client
```bash
cd client
npm install
npm run dev
```

Open http://localhost:5173

## Notes
- Email reminders require a Gmail App Password (not your regular password)
- OpenAI API key is required for the AI cover letter feature
- MongoDB must be running locally or provide a MongoDB Atlas URI
