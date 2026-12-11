# Echoo frontend

React and Vite client for the Spring Boot application in `../backend`. Authentication uses Spring Security's form login and HTTP session cookie; no token or password is saved in browser storage.

## Configuration

For local development, Vite runs on port 3000 and proxies `/api` and `/ws` to `http://localhost:8080`, keeping REST and WebSocket requests same-origin in the browser and matching the backend's default allowed WebSocket origin. Copy `.env.example` to `.env` only when the backend uses another origin, then set `VITE_API_BASE_URL` to the backend origin. For a deployed frontend on a different origin, the backend must allow that origin in `app.frontend-origins`, allow credentialed REST CORS, and use compatible cookie SameSite/Secure settings. The provided backend has a WebSocket allowed-origin setting but no explicit REST CORS configuration.

The frontend obtains a CSRF token from `GET /api/csrf` and sends it in the returned header for unsafe requests. Login posts URL-encoded `username` and `password` to `/api/login`. The authenticated session cookie is reused by REST and the `/ws` WebSocket handshake.

## Run on Windows

Start the backend in one PowerShell window:

```powershell
cd E:\Projects\Echoo\backend
.\mvnw.cmd spring-boot:run -Dspring-boot.run.profiles=local
```

The ignored `backend/src/main/resources/application-local.properties` preserves the existing local MySQL connection settings. For deployment, use `DB_PASSWORD` and optionally `DB_URL` and `DB_USERNAME` with the default configuration instead. In another window:

```powershell
cd E:\Projects\Echoo\frontend
npm install
npm run dev
```

Open the Vite URL printed in the terminal (normally `http://localhost:3000`). For a production bundle, run `npm run build` from `frontend/`.

## API contracts used

- `GET /api/csrf` → `{ token, headerName }`
- `POST /api/login` (form encoded `username`, `password`) → 204 and an authenticated session cookie; 401 for invalid credentials
- `POST /api/register` (JSON `{ username, displayName, password }`) → 201 `{ username, displayName }`; duplicate username returns 409
- `GET /api/me` → current `{ username, displayName }`
- `GET /api/users?q=prefix` → up to 20 username-prefix matches
- `GET /api/conversations` → `[{ person, lastMessage }]`
- `GET /api/message/{peer}?before={id}` → up to 50 messages in chronological order
- `POST /api/message` (JSON `{ recipient, body }`) → 201 saved message, also published to relevant WebSocket sessions. This route was added to expose the existing `ChatService.send` method.
- `POST /logout` → Spring Security session logout
- `ws://localhost:8080/ws` (or `wss` on HTTPS) → authenticated-session WebSocket; server sends serialized `ChatMessage` objects `{ id, sender, recipient, body, sendAt }` to sender and recipient.

The backend does not currently return unread counts, so the interface does not show unread badges. Search is username-prefix matching as implemented by the server.

## Manual verification

1. Register a user with a username, display name, and password. A duplicate username should show the backend's conflict response.
2. Sign in; invalid credentials should be reported without a fake success state.
3. Open two browsers or a private window, register/sign in with another account, and search for the other username.
4. Open a conversation, send a message, and confirm it appears in both sessions; refresh and confirm history is loaded.
5. Try the theme toggle, mobile list/back navigation, multiline composer (Shift+Enter), and logout.
