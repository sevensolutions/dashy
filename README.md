# Dashy

A small self-hosted start page for your network services, built with Nuxt 4 and Tailwind CSS.

- Groups and apps can be created, edited, reordered and deleted in the UI (click **Edit**)
- Data is stored in a single JSON file (`data/dashboard.json`), written atomically
- Server-side status checks show green/red dots and accept self-signed certificates
- Icons can be a [Lucide](https://lucide.dev/icons) icon name (bundled, works offline) or an image that is
  uploaded or downloaded from a URL once and served by Dashy (`data/icons/`), so browsers never load external images
- No authentication: run it on your LAN only

## Development

```bash
npm install
npm run dev          # http://localhost:3000
npx nuxi typecheck
```

Requires Node 22.21+ or 24.11+.

## Docker

```bash
docker compose up -d --build   # http://<host>:3000
```

Data is stored in `./data/` on the host: `dashboard.json` plus uploaded icons in `icons/`.
The container runs as uid 1000, so that folder must be writable by it (`sudo chown -R 1000:1000 ./data`).

## CI

`.github/workflows/docker.yml` lints, typechecks and builds a `linux/amd64` image,
then pushes it to `docker.sevencloud.io/dashy`.

| Trigger | Tags pushed |
|---|---|
| push to `main` | `latest`, `sha-<short>` |
| tag `v1.2.3` | `1.2.3`, `1.2`, `1` |
| pull request | built only, not pushed |

Required repository secrets: `REGISTRY_USERNAME`, `REGISTRY_PASSWORD`.

To deploy from the registry, replace `build: .` in `docker-compose.yml` with
`image: docker.sevencloud.io/dashy:latest`.

## Security

- No authentication. Anyone who can reach Dashy can edit it, so keep it on your LAN.
- Strict Content Security Policy via `nuxt-security`: scripts only from Dashy itself (nonce-based),
  images only from Dashy (`'self'` and `data:`), no framing. HSTS and `upgrade-insecure-requests`
  are off so Dashy keeps working over plain http.
- Requests that change data are rejected when a browser marks them as coming from another
  website (CSRF protection, `server/middleware/same-origin.ts`). CLI clients without browser
  headers still work.
- No CORS headers, so other websites can't read the dashboard through your browser.
- Stored SVG icons are served with a sandboxing CSP, so they can't run scripts.

## Configuration

| Env var | Default | Description |
|---|---|---|
| `NUXT_DATA_FILE` | `./data/dashboard.json` | Path of the JSON data file |
| `NUXT_STATUS_INTERVAL` | `60` | Seconds between status checks (min 10) |
| `PORT` / `HOST` | `3000` / `0.0.0.0` | Listen address |

## API

| Method & path | Body |
|---|---|
| `GET /api/dashboard` | – |
| `POST /api/groups`, `PUT /api/groups/:id` | `{ name }` |
| `DELETE /api/groups/:id` | – (also deletes the group's apps) |
| `POST /api/apps`, `PUT /api/apps/:id` | `{ groupId, name, url, description?, icon?: { type: 'lucide'\|'image', value }, statusCheck, checkMethod?: 'HEAD'\|'GET' }` |
| `DELETE /api/apps/:id` | – |
| `PUT /api/order` | `{ groups?: string[], apps?: { [groupId]: string[] } }` |
| `GET /api/status` | – |
| `POST /api/icons` | multipart form, field `file` (max 1 MB) → `{ id }` |
| `POST /api/icons/fetch` | `{ url }` → downloads the image → `{ id }` |
| `GET /icons/:id` | serves a stored icon |
