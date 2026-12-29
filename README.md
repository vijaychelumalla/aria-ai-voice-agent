
# Aria – AI Voice Agent for Aura Skincare

Aria is an AI-powered real-time voice assistant built for Aura Skincare. It helps customers with order tracking, order cancellation, product-related policy queries, and human support handoffs through natural voice conversations.

## Features

- Real-time voice conversations
- English, Hindi and Hinglish support
- Automatic language detection
- Natural AI responses
- Order details lookup with customer verification
- Order cancellation for eligible Processing orders
- Human support handoff
- Call history and transcript tracking
- Dashboard with call analytics
- Customizable voice settings
- Persistent Control Panel preferences

## Tech Stack

### Frontend
- React.js
- Vite
- CSS
- LiveKit React Components

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose

### AI & Voice
- LiveKit Agents
- Groq – Speech-to-Text and LLM
- Gemini TTS – Text-to-Speech

## Project Structure

```text
aria-ai-voice-agent/
│
├── frontend/
│   ├── src/
│   └── package.json
│
├── backend/
│   ├── models/
│   ├── routes/
│   ├── voice-agent/
│   ├── server.js
│   └── package.json
│
├── README.md
├── DECISIONS.md
└── .gitignore
```

## Installation

### 1. Clone Repository

```bash
git clone https://github.com/vijaychelumalla/aria-ai-voice-agent.git
cd aria-ai-voice-agent
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder and configure the required environment variables.

Start backend:

```bash
npm run dev
```

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

## Environment Variables

Configure the following variables in `backend/.env`:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
LIVEKIT_URL=your_livekit_url
LIVEKIT_API_KEY=your_livekit_api_key
LIVEKIT_API_SECRET=your_livekit_api_secret
GROQ_API_KEY=your_groq_api_key
GOOGLE_API_KEY=your_google_api_key
```

Never commit your actual `.env` file or API keys.

## Application Modules

- Dashboard – Call statistics and analytics.
- Voice Agent – Real-time customer conversations.
- Control Panel – Voice and response customization.
- Call History – Previous calls and transcripts.
- Human Support – Manage customer handoff requests.

## Security

- Customer identity verification before order information is disclosed.
- Order cancellation requires explicit customer confirmation.
- Only eligible orders can be cancelled.
- Sensitive environment variables are excluded from version control.

## Author

**Vijay Chellumalla**

B.Tech Information Technology

LinkedIn: https://www.linkedin.com/in/vijay-chelumalla-63978b367/
