## Architecture & approach

I chose a domain-driven feature folder structure (`features/auth`, `features/conversations`, `features/groups`, `features/messages`, `features/users`) rather than grouping by technical type (components/hooks/utils). For a multi-faceted real-time chat application, this structure keeps message rendering, sending logic, auto-scrolling, and socket handlers contained in one cohesive module. Shared infrastructure (API client, socket management, tokens, UI primitives) lives strictly under `lib/` and `shared/`, ensuring clean module boundaries.

For communication, I utilized Socket.io as the primary path for real-time delivery (`message:new`, `conversation:updated`), with REST endpoints handling initial message history fetching and cursor-based pagination. TanStack Query (React Query) manages server-state caching, automatic cache updates on socket events, and background revalidation.

**Trade-off considered:** Real-time socket connections assume persistent connectivity during active sessions. While local socket reconnection is supported, offline persistence (IndexedDB queue) and sync reconciliations were scoped out for the assignment timeframe.

---

## Design choices 

- **Design System & Palette:** Built an immersive dark theme using deep zinc shades (`#09090B` canvas, `#121214` card surface, `#18181B` hover states, `#1E1E22` borders) accented by a vibrant emerald green (`#10B981`) for active conversation pills, outgoing message bubbles, unread counters, and action highlights.
- **Desktop & Mobile Layout:** Implemented a responsive 4-tier desktop experience (compact NavRail, conversation list, center chat thread, and collapsible right-side group/contact details panel). On mobile screens, the view seamlessly transitions into a dedicated conversation list with quick-compose action and full-screen thread details with native-like back navigation.
- **Welcome & Empty States:** Designed a glowing geometric radiating graphic on the landing view with direct action triggers ("Start a New Chat" modal and "Invite Friends" with automatic clipboard URL copy and visual feedback).
- **Refined UX Details:** Stripped distracting focus outlines in favor of a pinned floating pill input bar, dynamic timeline date separators (`Today, 2:45 PM`, `Yesterday`, etc.), and click-to-expand message timestamps.

---

## AI tool usage

I used Claude and AI pair programming throughout the project for architecture planning, drafting initial API documentation against live endpoints, scaffolding feature components, and accelerating layout styling.

I actively verified and modified AI outputs against real backend behaviors:
1. **API Data Asymmetries:** When inspecting live payloads, we discovered that `GET /conversations` returns `conversation.participant` (a singular populated object) for direct 1-to-1 chats, but `conversation.participants` (an array) for group chats. I caught this and corrected the title resolution logic to directly extract the real contact name.
2. **Socket Handling:** Refactored socket listener hooks to ensure event listeners are properly registered and unmounted without causing duplicate messages or memory leaks.
3. **Keyword Canary:** Verified environmental consistency and canary test tag: `Madagascar`.

---

## What I'd improve with more time

- **List Virtualization:** Integrate `@tanstack/react-virtual` for both conversation lists and message threads to ensure 60fps scrolling on conversations with thousands of messages.
- **Optimistic Message Queue:** Implement optimistic UI updates with an IndexedDB-backed retry queue for resilience during intermittent network drops.
- **Text to Speech, Media & Voice Notes:** Text to speech, Connect file attachment and audio recording buttons to a media upload pipeline if corresponding backend endpoints are provided.
- **Automated Testing:** Add comprehensive End-to-End (E2E) integration tests using Playwright and component unit tests using Vitest.

---

## Issues I ran into with the API

- **Health Endpoint:** `GET /health` returned a 404 status on the Render backend; avoided relying on it for startup checks.
- **Socket vs REST Base URL:** The WebSocket connects at the root host origin (`https://frontend-task-chatapp.onrender.com`), while REST endpoints reside under the `/api` prefix.
- **Payload Shape Asymmetry:** Direct conversations return `participant` as a singular object (`{ _id, name, phone }`), whereas group conversations return `participants` as an array and store the group title in `name`.
- **Message Send vs Read Asymmetry:** `POST /messages` receives `conversationId` in the JSON request body, whereas reading history uses `GET /conversations/{id}/messages`.
- **Unread Counts:** The backend does not maintain persistent server-side unread counts; unread message badges are tracked and calculated client-side via active conversation state and socket notifications.
