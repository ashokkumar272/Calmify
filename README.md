# Calmify

A full-stack student project exploring how people can move from a self-guided chat to a live conversation with a peer or counselor. React and TypeScript power the interface. Express, Socket.IO and MongoDB handle requests, messages and session history.

[Hosted frontend](https://calmify-frontend-363o.onrender.com/) · [Local setup](#local-setup) · [Two-browser demo](#two-browser-demo) · [Tests](#tests)

**Demo only.** Use fictional information. Guest sessions can store messages, and configured AI providers may receive prompts. The project does not guarantee a staffed response or emergency assistance.

## Follow a session

Use the [two-browser demo](#two-browser-demo) to see the same conversation from both sides. Start with a fictional concern such as exam stress, request a handoff, then accept it in the second browser.

## Product walkthrough

~~~mermaid
flowchart LR
  A[Guest or patient] --> B[Chat assistant]
  A --> C[Request a session]
  C --> D[Peer queue]
  C --> E[Counselor queue]
  D --> F[Live conversation]
  E --> F
~~~

<details>
<summary>View the original landing page screenshot</summary>

This earlier portfolio capture predates the dark theme. Its service and privacy claims are historical design copy and have not been verified.

![Early Calmify landing page with chat and crisis resource entry points](docs/early-home.png)
</details>

| Role | Start here | What to explore |
| --- | --- | --- |
| Patient | /chatbot | Guest chat, assessments, meditation and support requests |
| Peer | /dashboard | Available requests, peer chats and resources |
| Counselor | /dashboard | Session requests, session details and notes |
| Admin | /admin/analytics | Aggregate activity and analytics |

## How it works

~~~mermaid
flowchart TD
  UI[React client] -->|REST requests| API[Express API]
  UI <-->|Live events| WS[Socket.IO]
  API --> DB[(MongoDB)]
  WS --> DB
  API -->|Optional| AI[Groq chat provider]
  API --> U[Urgent request workflow]
~~~

- [Role routing](frontend/src/components/HomeRedirect.tsx) selects the first screen after login. [Backend middleware](backend/middleware/rbac.js) defines role and permission checks separately.
- [HTTP requests](frontend/src/services/api.ts) use the API path. [Socket.IO](frontend/src/services/socket.ts) uses the server origin for live events. Both default to port 5000.
- [Chat provider](backend/utils/aiChatbot.js) supports Groq and fallback responses. A fallback response does not establish provider availability.
- [Escalation routes](backend/routes/urgent.js) accept session details, severity and a reason, then expose alert and response operations. These are application workflows. Clinical accuracy and real-world response times have not been evaluated.

## Local setup

Use Node.js 22 or later, npm and a local MongoDB instance. Run the following commands from the repository root in PowerShell. Keep local environment files out of Git.

~~~powershell
if (!(Test-Path backend/.env)) { Copy-Item backend/.env.example backend/.env }
if (!(Test-Path frontend/.env)) { Copy-Item frontend/.env.example frontend/.env }
npm install --prefix backend
npm install --prefix frontend
~~~

For a fresh checkout, copy each example once. Preserve any existing local settings. Set these values in the respective files.

| File | Variable | Local value |
| --- | --- | --- |
| backend/.env | MONGODB_URI | mongodb://127.0.0.1:27017/calmify_demo |
| backend/.env | NODE_ENV | development |
| backend/.env | PORT | 5000 |
| backend/.env | ALLOWED_ORIGINS | http://localhost:8080 |
| backend/.env | JWT_SECRET, JWT_REFRESH_SECRET, SESSION_SECRET | A different random secret for each |
| backend/.env | GROQ_API_KEY | Optional for live model responses |
| frontend/.env | VITE_API_URL | http://localhost:5000/api |

In one terminal, run the backend. Seed only an isolated local demo database. The optional seed command creates four predictable test accounts, including an administrator. It skips existing email addresses or usernames. Never expose a seeded server publicly.

~~~sh
cd backend
npm run seed
npm run dev
~~~

Check [API health](http://localhost:5000/api/health) for database connectivity. In a second terminal from the repository root, start the frontend.

~~~sh
cd frontend
npm run dev
~~~

Open [localhost:8080](http://localhost:8080). If another process occupies either port, update the API URL and allowed origins together.

## Two-browser demo

1. Open two browser profiles so the sign-ins remain separate. Use the patient and peer fixtures in the [local seed script](backend/scripts/seedDatabase.js).
2. In the patient window, open /peer/request and submit a fictional request about preparing for an exam.
3. In the peer window, open /peer/available and accept the request. Check that each window opens the same session.
4. Exchange a message in each direction. Check the session list after leaving. Repeat with the counselor fixture to explore the counselor view.

## Tests

~~~sh
npm test --prefix backend -- --runInBand --coverage=false
npm run build --prefix frontend
~~~

The Jest suite checks the demo database guard, repeated runs, identity conflicts and cleanup after write errors using test doubles. The browser walkthrough requires a running database and separate sessions.
