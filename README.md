# Voice AI Platform

A full-stack session-based conversation management system built with:

- NestJS (Backend)
- MongoDB
- Next.js (Frontend)
- Docker

---

## Features
- Create a session
- Add conversation events
- Retrieve session events with pagination
- Retrieve session list with pagination
- Complete sessions with lifecycle validation
- Proper HTTP error handling
- Fully Dockerized setup

---

## Application URLs
After starting the application:

Frontend:
http://localhost:3001

Backend:
http://localhost:3000

---

## How to Run 

### - Run with Docker

Application can be executed using Docker. First Build docker image and then Run it, using below commands: 

#### To Build
```bash
docker-compose build --no-cache
```
#### To Run
```bash
docker-compose up
```

Once docker is up and running navigate to http://localhost:3001 to use the application

### - Run Locally (Without Docker)

Application can be executed without Docker as well, for that backend and frontend has to be run separately, using below commands:

#### To Run Backend
```bash
cd backend
npm install
npm run start:dev
```
#### To Run Frontend
```bash
cd frontend
npm install
npm run dev
```
Once both frontend and backend are up and running navigate to http://localhost:3001 to use the application

---

## Assumptions Made
- Authentication and authorization are not required.
- Offset-based pagination is sufficient for current dataset size.
- Session ID is provided by the client.
- No distributed scaling is required for this implementation.

---

## Architecture
```bash
Frontend (Next.js)
↓
Backend (NestJS REST API)
↓
MongoDB
```
The backend follows a modular NestJS architecture with clear separation between:
- Controllers
- Services
- Schemas
- DTOs

Detailed architectural decisions is provided in DESIGN.md.

---

## API Endpoints
- Create Session
```bash
POST /sessions
```
- Get Session Detail
```bash
GET /sessions/:sessionId?limit=&offset=
```
- Add Event
```bash
POST /sessions/:sessionId/events
```
- Complete Session
```bash
PATCH /sessions/:sessionId/complete
```
- List Sessions
```bash
GET /sessions?limit=&offset=
```

---

## Design Highlights
- Modular NestJS architecture
- Lifecycle state validation (initiated → active → completed / failed)
- MongoDB compound indexing for performance
- Paginated responses with metadata
- Reusable frontend UI components
- Controlled scroll for improved UX
- Clean separation of concerns

---