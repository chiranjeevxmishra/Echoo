# Echoo

Echoo is a Spring Boot messaging backend and a React + Vite frontend.

## Project layout

```text
Echoo/
├── backend/       Spring Boot, Maven wrapper, Java source and tests
├── frontend/      React + Vite application
├── .gitignore
└── README.md
```

## Local development on Windows

The local MySQL settings, including the database password already used by this checkout, are kept in `backend/src/main/resources/application-local.properties`. That file is ignored by the root `.gitignore`. The default `application.properties` contains no credential; deployment should provide `DB_PASSWORD` and may set `DB_URL` and `DB_USERNAME`.

Start the backend in PowerShell:

```powershell
cd E:\Projects\Echoo\backend
.\mvnw.cmd spring-boot:run -Dspring-boot.run.profiles=local
```

Start the frontend in a second PowerShell window:

```powershell
cd E:\Projects\Echoo\frontend
npm install
npm run dev
```

Open `http://localhost:3000`. Vite proxies REST requests and the WebSocket connection to the backend at `localhost:8080`.

## Verification commands

```powershell
cd E:\Projects\Echoo\backend
.\mvnw.cmd test
```

```powershell
cd E:\Projects\Echoo\frontend
npm run build
```

The backend test suite starts the Spring application context and therefore requires the configured MySQL service. More frontend configuration and API details are in [frontend/README.md](frontend/README.md).
