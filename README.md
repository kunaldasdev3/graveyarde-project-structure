# GRAVEYARDE

Starter monorepo for the GRAVEYARDE community platform.

## Stack
- Client: React, TypeScript, Vite, Tailwind CSS, React Router
- Server: Node.js, Express, TypeScript
- Firebase integration points: Firebase Authentication, Cloud Firestore, Firebase Storage, Firebase Admin SDK

## Requirements
- Node.js 20+
- npm 10+

## Setup
1. Install dependencies from the project root:

   ```bash
   npm install
   ```

2. Copy environment examples:

   ```bash
   cp client/.env.example client/.env
   cp server/.env.example server/.env
   ```

   On Windows PowerShell, use `Copy-Item client/.env.example client/.env` and the equivalent for `server`.

3. Add your Firebase web configuration to `client/.env` and Firebase Admin credentials to `server/.env`. Never put Admin SDK credentials in the client.

4. Start both apps:

   ```bash
   npm run dev
   ```

- Client: http://localhost:5173
- API: http://localhost:5000
- Health check: http://localhost:5000/api/v1/health

## Connected client routes
The React Router route tree is in `client/src/routes/AppRouter.tsx`. It includes public pages, authentication pages, project pages, community pages, user dashboard, messages, and admin pages. The page components are starter placeholders so the routes work immediately and can be implemented one by one.

## Connected API routes
Express mounts the versioned API router at `/api/v1`. Route modules are grouped by feature in `server/src/routes/`. Implement business logic in services and repositories; controllers should stay thin.

Initial API groups:
- `/health`
- `/auth`
- `/users`
- `/projects`
- `/categories`
- `/comments`
- `/proposals`
- `/collaborations`
- `/messages`
- `/notifications`
- `/admin`

Most feature endpoints intentionally return `501 Not Implemented` until their real Firebase-backed service logic is added. This avoids pretending that unfinished features are functional.

## Important security notes
- Do not commit `.env` files or service-account JSON files.
- Firebase Admin SDK must only run on the server.
- Verify Firebase ID tokens in authentication middleware before accepting protected requests.
- Add Firestore and Storage security rules before allowing real user data or uploads.
- A project submission does not transfer intellectual-property ownership. Reuse and commercial permissions must be explicitly granted by the project owner.

## Suggested build order
1. Configure Firebase and authentication.
2. Build project submission, moderation, discovery, and project details.
3. Build resurrection proposals and owner decisions.
4. Add comments, profiles, dashboard, and notifications.
5. Add collaboration workspaces and private messaging.
6. Complete admin moderation, tests, security rules, and production deployment.

This is a starter scaffold, not a finished production application.
