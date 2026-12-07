# FleetIQ (unified)

Single Vite app combining **Frontend_fleetIQ** (client fleet app) and **Backoffice_fleetIQ** (admin) with one login.

## Run

From the `FleetIQ1` folder containing `package.json`:

```bash
npm install
npm run dev
```

Open the URL Vite prints, usually `http://127.0.0.1:5205/`. Vite may choose the next available port.
Vite compiles the application's TypeScript and JSX. To preview a production build locally,
run `npm run build` followed by `npm run preview` and open the preview URL.

## Routes

| Path | Who |
|------|-----|
| `/login` | Unified login (demo profile selector) |
| `/app` | Client FleetIQ (map, suivie, parc, alertes…) |
| `/backoffice/*` | Back-office (dashboard, clients, packs, SIMs, équipements, SAV) |

Mock auth: any email + password. Choose a demo profile on the login screen.

## Layout

- `src/auth/` – session + unified login
- `src/ClientApp.tsx` – former Frontend app
- `src/backoffice/` – former Backoffice `src/`
- Legacy folders `../Frontend_fleetIQ` and `../Backoffice_fleetIQ` are unchanged.
