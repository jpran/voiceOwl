# Voice AI Platform – Design Document

## System Overview

The Voice AI Platform is a session-based conversation management system that allows:
- Creating conversation sessions
- Adding ordered conversation events
- Paginated retrieval of sessions
- Paginated retrieval of events
- Controlled session lifecycle transitions

The system emphasizes:
- Idempotency
- Correctness under concurrency
- Indexed queries for scale
- Lifecycle validation
- Docker-based deployment

Architecture:
```bash
Next.js   (Frontend)
  ↓  REST
NestJS    (Backend)
  ↓
MongoDB
```
---

## Design Questions

### 1. How did you ensure idempotency?

- Using proper indexes
  * In Session Creation - "sessionId" is uniquely indexed.
  * In Event Creation - Compound unique index is created on "sessionId" & "eventId"
- ```unique: true```: Used to prevent duplicate sessions even under retry or network duplication.
- Duplicate session/event creation attempts fail with a controlled error, as MongoDB prevents duplicate insert and error is handled accordingly in backend.

This guarantees exactly-once session/event creation ensuring idempotency.

⸻

### 2. How does the design behave under concurrent requests?

Concurrent creation/update requests are handled via:
- Unique single-field and compound index 
- MongoDB guarantees atomicity at document level for write operations.
- Using conditional update
   ```
   findOneAndUpdate({ sessionId, status: 'active' }, { $set: { status: 'completed' } })
   ```
This ensures even if two requests arrive simultaneously, only one insert succeeds and the second fails safely due to uniqueness constraint. 
This also ensures No race conditions happens.

⸻

### 3. What MongoDB indexes did you choose and why?

#### - Single-field Session-ID Index ```{ sessionId: 1 } (unique)```
- To prevent duplicate sessions creation
- To enable fast lookups by sessionId

#### - Session-ID and Event-Id Compound Index ```{ sessionId: 1, eventId: 1 } (unique)```
- To ensure idempotent event writes
- To Prevent duplicate events creation

#### - Session-ID and Timestamp Compound Index ```{ sessionId: 1, timestamp: 1 }```
- To optimize paginated ordered retrieval
- To prevent collection scan on event listing

#### These indexes support:
- Fast lookups
- Stable pagination
- Concurrency safety
- Write integrity

⸻

### 4. How would you scale this system for millions of sessions per day?
- Horizontal Backend Scaling
- MongoDB Scaling (Replica Set Or Sharding)
- Pagination Upgrade (Replace offset-based pagination with cursor-based: ```?after=timestamp```)
- Event/Message Processing Workers (Kafka)
- Caching Layer using Redis (Rate limiting)
- Observability/Monitoring (OpenTelemetry, Structured logging)

⸻

### 5. What did you intentionally keep out of scope, and why?
- Authentication - Not required by assignment
- Authorization / RBAC - Out of scope
- Cursor-based pagination - Offset sufficient for scope
- Distributed locking - Mongo atomic operations sufficient
- Message queue - Not required by assignment
- Retry mechanisms - Not specified in requirement

The implementation focuses on correctness, modularity, and clean architecture without over-engineering.

---

## Sequence Diagrams

### Create Session
```
Client → Backend: POST /sessions
Backend → MongoDB: insert session (unique sessionId)
MongoDB → Backend: success / duplicate key
Backend → Client: 201 Created / 409 Conflict
```
### Add Event
```
Client → Backend: POST /sessions/:id/events
Backend → MongoDB: find session
Backend: validate status == active
Backend → MongoDB: insert event (unique compound index)
MongoDB → Backend: success / duplicate
Backend → Client: 201 Created
```
### Complete Session
```
Client → Backend: PATCH /sessions/:id/complete
Backend → MongoDB: findOneAndUpdate with status=active condition
MongoDB → Backend: updated doc or null
Backend → Client: updated session or 400 error
```
---

## Lifecycle Design

Session states:
- initiate → active
- initiate → failed
- active → completed
- active → failed

To ensure consistent business state below rules enforced at service layer:
- Only active sessions can transition to Complete State.
- Completed or failed sessions are immutable.
- Events cannot be added to non-active sessions.

---

## Design Principles Applied
### Backend
- Modular NestJS architecture
- DTO validation
- Exception-driven control flow
- Atomic Mongo updates
- Proper indexing strategy
- Separation of controller and service logic

### Frontend
- Reusable components
- API abstraction layer
- Pagination controlled by backend metadata
- Disabled states based on server truth
- Controlled scroll UX
- Stateless rendering

---

## Data Integrity Strategy
- Unique constraints enforce write correctness
- Atomic updates prevent race conditions
- Lifecycle validation prevents invalid transitions
- Explicit error handling improves reliability

---

## Production Considerations

If deployed to production, the following enhancements would be introduced:
- Add API rate limiting
- Enable input validation pipes globally
- Add structured logging
- Enable health check endpoint
- Add database connection pooling tuning
- Add retry policies for transient DB errors

---

## Conclusion

This design ensures:
- Idempotent writes
- Safe concurrent operations
- Indexed, scalable queries
- Clear lifecycle management
- Clean separation of concerns
- Horizontal scalability readiness

The system is designed to scale incrementally without architectural rewrites.

---
