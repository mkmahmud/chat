# Chat API Documentation

REST + WebSocket documentation for the take-home chat app, written from the OpenAPI spec plus
live responses observed while exercising each endpoint. The spec intentionally left response
bodies and status codes undocumented — those are formalized below based on actual output.

## Overview

- **REST base URL:** `https://frontend-task-chatapp.onrender.com/api`
- **WebSocket:** connects at the server's **root origin**, not the `/api` base — Socket.io
  serves itself at `/socket.io/` on the host root.
  ```js
  const socket = io('https://frontend-task-chatapp.onrender.com', { auth: { token } });
  ```
- **Auth (REST):** Bearer JWT. Obtain a token from `POST /auth/login`, then send
  `Authorization: Bearer <token>` on every protected request.
- **Auth (WebSocket):** same JWT, passed in the Socket.io handshake `auth` payload (not a
  header). An invalid or missing token is rejected at connection time.
- **Content type:** `application/json` for all REST bodies.
- **Error shape (observed in health route):**
  ```json
  {
    "error": {
      "message": "Route not found",
      "code": "NOT_FOUND"
    }
  }
  ```
  Only a 404 was exercised in this pass — worth expanding with validation/auth error examples
  as they come up during implementation.

---

## Auth

### `POST /auth/login` — Log in or register

Single endpoint for both flows: a new phone number is registered automatically, an existing
one logs in. No separate signup step.

**Request body**
```json
{
  "phone": "+1111000011",
  "name": "Jhone Me"
}
```

**Response `200`**
```json
{
  "token": "<jwt>",
  "user": {
    "_id": "6a890438e5d6aac975261403",
    "name": "Jhone Me",
    "phone": "+1111000011",
    "createdAt": "2026-08-22T02:06:48.151Z"
  }
}
```

### `GET /auth/me` — Current user

Returns the user tied to the bearer token. Used to restore a session on refresh/app load.

**Auth required:** Yes

**Response `200`**
```json
{
  "_id": "6a890438e5d6aac975261403",
  "name": "Jhone Me",
  "phone": "+1111000011",
  "createdAt": "2026-08-22T02:06:48.151Z"
}
```

---

## Users

### `GET /users/search` — Search users by name or phone

**Auth required:** Yes

**Query params**

| Name | Type   | Required | Description                  |
|------|--------|----------|-------------------------------|
| `q`  | string | Yes      | Search term — name or phone. |

**Response `200`** — not confirmed against a populated dataset in this pass; expected to
follow the same user shape as `/auth/me`, likely wrapped in a `data` array like
`GET /conversations` below. Confirm and lock this down before building the search UI.

---

## Conversations

A conversation is either **direct** (1-to-1) or a **group** (3+ members). Both use the same
underlying resource and the same message endpoints/events.

### `GET /conversations` — List my conversations

**Auth required:** Yes

**Response `200`**
```json
{
  "data": []
}
```
(Empty because no conversations existed yet on this account — confirms list responses are
wrapped in a `data` key, not returned as a bare array.)

### `POST /conversations` — Start a direct conversation

Starts (or reopens, if one already exists) a 1-to-1 conversation.

**Auth required:** Yes

**Request body**
```json
{
  "userId": "665f0c2a9b1e4a0012ab34cd"
}
```

### `GET /conversations/{id}/messages` — Get message history

Cursor-paginated message history.

**Auth required:** Yes

**Path params:** `id` — the conversation id.

**Query params**

| Name     | Type    | Description                                     |
|----------|---------|---------------------------------------------------|
| `limit`  | integer | Max messages per page (example: `20`).             |
| `before` | string  | Cursor — fetch the page before a given message id. |

Cursor-based, not offset-based — "load older messages" should track the oldest loaded
message's cursor, not a page number.

---

## Groups

Groups are conversations with 3+ members, a name, and one or more admins (creator starts as
admin). Only admins manage membership/admins/rename; any member can leave on their own.

### `POST /conversations/group` — Create a group

**Auth required:** Yes

**Request body**
```json
{
  "name": "Project Team",
  "participantIds": ["string"]
}
```

### `POST /conversations/{id}/participants` — Add members to a group

**Auth required:** Yes (admin only)

**Path params:** `id` — the group id.

**Request body**
```json
{ "userIds": ["string"] }
```

### `DELETE /conversations/{id}/participants/{userId}` — Remove a member / leave a group

Passing your own user id as `userId` leaves the group (no admin privilege required for that
specific case).

**Auth required:** Yes (admin only, except removing yourself)

**Path params:** `id` — the group id. `userId` — the member to remove.

### `POST /conversations/{id}/admins` — Promote a member to admin

**Auth required:** Yes (admin only)

**Path params:** `id` — the group id.

**Request body**
```json
{ "userId": "string" }
```

### `PATCH /conversations/{id}` — Rename a group

**Auth required:** Yes (admin only)

**Path params:** `id` — the group id.

**Request body**
```json
{ "name": "Renamed Team" }
```

---

## Messages

### `POST /messages` — Send a message (REST path)

**Auth required:** Yes

**Request body**
```json
{
  "conversationId": "string",
  "text": "Hello!"
}
```

Triggers the same `message:new` broadcast as the WebSocket send path below — REST and socket
sends are two entry points to the same delivery mechanism, not two separate systems.

### WebSocket events

| Direction        | Event                | Payload                              | Notes                                                             |
|-------------------|-----------------------|----------------------------------------|--------------------------------------------------------------------|
| Client → Server   | `message:send`        | `{ conversationId, text }`             | Optional ack callback for delivery confirmation.                   |
| Server → Client    | `message:new`          | New message object                    | Fired for both REST and socket sends.                              |
| Server → Client    | `conversation:updated` | Updated conversation object            | Fires on group created, renamed, or membership/admin changes.      |

Given both a REST send and a socket `message:send` event exist, the app should pick one path
consistently (socket preferred, since the connection is already open and it's the intended
real-time path) rather than sending via both for the same message.

---

## System

### `GET /health` — Health check

**Observed behavior:** returned `404 Route not found` rather than a health payload. Documented
as-is; not relied on for any app logic since it isn't reliably available. See write-up.

