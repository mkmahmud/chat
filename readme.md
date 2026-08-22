# Echo — Real-Time Chat Application

A real-time messaging web application built with Next.js 16, React 19, Tailwind CSS v4, TanStack Query, and Socket.io.

#live https://taghyeer.mkmahmud.dev

---

## Tech Stack

- **Framework:** Next.js 16.3 (App Router, Turbopack)
- **UI & State:** React 19, TypeScript 5, TanStack Query v5 (React Query)
- **Styling:** Tailwind CSS v4 (Dark design system with Emerald `#10B981` accents)
- **Real-Time Communication:** Socket.io Client (`socket.io-client`)
- **API & Protocol:** REST (Auth, History, Pagination) + WebSockets (Real-time delivery)

---

## Getting Started

### 1. Prerequisites
- **Node.js:** v18.17+ or v20+
- **npm** / **pnpm** / **yarn**

### 2. Installation
```bash
# Clone or navigate to the project directory
cd tagyheer

# Install dependencies
npm install
```

### 3. Environment Configuration
Create a `.env.local` or `.env` file in the root directory:
```env
NEXT_PUBLIC_API_BASE_URL=https://frontend-task-chatapp.onrender.com/api
```

### 4. Running Locally
```bash
# Start development server (Turbopack)
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

### 5. Production Build
```bash
# Build optimized production bundle
npm run build

# Start production server
npm start
```

---

## Core Features

- **Direct & Group Chats:** 1-to-1 direct messaging and multi-member group conversations with admin promotion and member management.
- **Real-Time Delivery:** Instant bi-directional messaging over WebSockets (`message:new`, `conversation:updated`).
- **Responsive Multi-Pane Interface:**
  - **Desktop:** Compact NavRail + Conversation Sidebar + Center Chat Thread + Collapsible Profile/Group Details Panel.
  - **Mobile:** Dedicated Conversation List with Floating Action Button (FAB) and full-screen thread details with native back navigation.
- **Smart Timeline & Bubbles:** Dynamic date separators (`Today, 2:45 PM`, `Yesterday`, etc.) and click-to-expand message timestamps with delivery indicators (`✓✓`).
- **Empty State & Quick Invite:** Geometric radiating welcome screen with instant clipboard URL copy.

---

## Documentation

- 📄 **Part 3 Write-Up (Thought Process):** [docs/writeup.md](docs/writeup.md)
- 📡 **API Documentation:** [docs/api.document.md](docs/api.document.md)
