
# Technical Decisions – Aria AI Voice Agent

## 1. Project Overview

Aria is a real-time AI voice assistant developed for Aura Skincare to handle customer support queries, order tracking, eligible order cancellations, and human support handoffs.

The following technologies and architectural decisions were made to build a responsive, maintainable, and scalable application.

## 2. LiveKit – Real-Time Voice Infrastructure

**Decision:** LiveKit Agents and LiveKit React Components.

**Reason:**
- Enables real-time browser-based voice conversations.
- Supports audio streaming between the frontend and AI agent.
- Provides room-based communication.
- Supports interruption handling and conversational audio workflows.

## 3. Groq – Speech-to-Text and Language Model

**Decision:** Groq with Whisper and GPT-OSS.

**Reason:**
- Provides speech transcription.
- Supports fast AI response generation.
- Helps maintain natural conversational interactions.
- Supports multilingual customer conversations.

## 4. Gemini TTS – Text-to-Speech

**Decision:** Google Gemini Text-to-Speech.

**Reason:**
- Generates natural-sounding voice responses.
- Supports configurable voice selection.
- Integrates with the LiveKit agent workflow.

## 5. MongoDB – Database

**Decision:** MongoDB with Mongoose.

**Reason:**
- Stores customer orders and call records.
- Stores human support handoff requests.
- Provides flexible document-based data storage.
- Mongoose provides schema validation and database operations.

## 6. React and Express Architecture

**Decision:** React with Vite for the frontend and Node.js with Express for the backend.

**Reason:**
- Separates frontend and backend responsibilities.
- Makes API integration easier.
- Supports reusable UI components.
- Simplifies future feature development.

## 7. Customer Verification and Safety

The application follows strict customer verification and action-confirmation rules.

- Order details require an order ID and the last four digits of the registered phone number.
- Order information is disclosed only after successful verification.
- Cancellation requires explicit customer confirmation.
- Only orders with Processing status are eligible for cancellation.
- Customers can be transferred to human support for damaged products, unknown queries, or when they request a human agent.
- Medical advice is outside the agent's scope and should be referred to a qualified doctor.

## 8. Control Panel

The Control Panel allows customization of:

- Speech speed
- Voice selection
- Conversation tone
- Language preference
- Response length
- Custom instructions

Settings are stored in browser localStorage and synchronized with the voice agent.

## 9. Call History and Analytics

Call records store relevant information such as:

- Customer intent
- Order ID
- Verification status
- Conversation transcript
- Resolution status
- Tools used
- Human handoff status
- Language and sentiment
- Call duration and summary

## 10. Future Improvements

- Production deployment and monitoring.
- Additional voice options.
- More advanced analytics.
- Improved error handling and fallback mechanisms.
- Automated follow-up management.
