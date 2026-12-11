# Route map

## Frontend (React Router)

| Path | Purpose |
|---|---|
| `/` | Homepage |
| `/explore` | Search and discover projects |
| `/categories` | Browse categories |
| `/trending` | Trending projects |
| `/resurrection` | Projects open to revival |
| `/success-stories` | Resurrected project stories |
| `/community` | Community feed |
| `/about` | About the platform |
| `/sign-in`, `/sign-up`, `/forgot-password` | Authentication screens |
| `/submit` | Submit a project |
| `/projects/:projectId` | Project details |
| `/projects/:projectId/edit` | Edit owned project |
| `/users/:username` | Creator profile |
| `/dashboard` | User dashboard |
| `/dashboard/projects` | User's projects |
| `/dashboard/proposals` | Sent/received resurrection proposals |
| `/dashboard/bookmarks` | Saved projects |
| `/messages`, `/messages/:conversationId` | Messaging |
| `/notifications` | Notifications |
| `/settings` | Account settings |
| `/admin`, `/admin/projects`, `/admin/reports` | Admin tools |

## API (Express)

All API paths are prefixed with `/api/v1`.

| Method | Path | Purpose |
|---|---|---|
| GET | `/health` | API health |
| ALL | `/auth`, `/auth/:id` | Authentication feature placeholder |
| ALL | `/users`, `/users/:id` | User feature placeholder |
| ALL | `/projects`, `/projects/:id` | Project feature placeholder |
| ALL | `/categories`, `/categories/:id` | Category feature placeholder |
| ALL | `/comments`, `/comments/:id` | Comment feature placeholder |
| ALL | `/proposals`, `/proposals/:id` | Resurrection proposal placeholder |
| ALL | `/collaborations`, `/collaborations/:id` | Collaboration placeholder |
| ALL | `/messages`, `/messages/:id` | Messaging placeholder |
| ALL | `/notifications`, `/notifications/:id` | Notification placeholder |
| ALL | `/admin`, `/admin/:id` | Admin placeholder |

The API feature endpoints intentionally return HTTP 501 until implemented. Replace the generic feature routers with method-specific controllers, validators, authorization, services, and repositories as each feature is built.
