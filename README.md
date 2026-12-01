# Dashy

A fast, self-hosted start page for the services on your network. Organize your apps into groups,
see at a glance what's up, and edit everything right in the browser. No config files, no database.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/screenshot-dark.png">
  <img alt="Dashy showing apps grouped into Media, Home, Infrastructure and Network, each with a logo and a green or red status dot" src="docs/screenshot-light.png">
</picture>

## Features

- **Edit in the browser.** Add, edit, reorder and delete groups and apps from the UI.
- **Status at a glance.** The server checks every app and shows a green, red or gray dot.
  Hover a dot for the HTTP code, response time or error.
- **Icons your way.** Pick any [Lucide](https://lucide.dev/icons) icon, upload an image, or paste
  a URL that Dashy downloads once. Icons are always served by Dashy itself, so your browser never
  calls out to third-party hosts.
- **Search** across names, descriptions and URLs.
- **Light and dark theme**, following your system or chosen manually.
- **One JSON file** holds all your data. Easy to back up, edit or version.
- **Hardened by default.** Strict Content Security Policy, CSRF protection, sandboxed SVGs.

## Quick start

Dashy runs as a single container. Images are published to GitHub Container Registry.

```yaml
# docker-compose.yml
services:
  dashy:
    image: ghcr.io/sevensolutions/dashy:latest
    container_name: dashy
    restart: unless-stopped
    ports:
      - "3000:3000"
    volumes:
      - ./data:/app/data
```

```bash
mkdir -p data && sudo chown 1000:1000 data   # the container runs as uid 1000
docker compose up -d
```

Open `http://<your-server>:3000` and click **Edit** to start adding apps.

<details>
<summary>Using <code>docker run</code> instead</summary>

```bash
mkdir -p data && sudo chown 1000:1000 data
docker run -d --name dashy --restart unless-stopped \
  -p 3000:3000 -v "$PWD/data:/app/data" \
  ghcr.io/sevensolutions/dashy:latest
```

</details>

> [!IMPORTANT]
> Dashy has **no login**. Anyone who can reach it can edit it. Run it on your home network or
> behind a reverse proxy with authentication, and don't expose it to the internet as-is.

## Using Dashy

### Groups and apps

Click **Edit** in the header to switch to edit mode. You can then:

- add groups with **+ Group** and apps with **+ App** (or **+** on a group),
- rename, reorder (arrows) and delete groups and apps,
- move an app to another group by changing its group in the app form.

Deleting a group also deletes the apps in it, and Dashy asks you to confirm.

### Icons

Each app has one of three icon types:

| Type | How |
|---|---|
| **Lucide** | Type an icon name such as `server`, `film` or `house`. Browse them at [lucide.dev/icons](https://lucide.dev/icons). |
| **Image** | Upload a file, or paste a URL and click **Fetch**. Dashy stores a copy and serves it from `/icons/…`. |
| **None** | The app's first letter is shown. |

Supported image formats are PNG, JPEG, GIF, WebP, AVIF, ICO and SVG, up to 1 MB. Logos for most
self-hosted apps are available from [dashboard-icons](https://github.com/homarr-labs/dashboard-icons).

### Status checks

The Dashy **server** checks each app every 60 seconds (configurable) and right after you save it.

- Any HTTP response below 500 counts as **up**, including `401` and redirects to a login page.
  `5xx` errors, timeouts and connection errors count as **down**.
- By default it sends a lightweight `HEAD` request and retries with `GET` if the app answers
  `405` or `501`. Some apps reject `HEAD` in other ways; switch those to **GET** in the app form.
- Self-signed certificates are accepted, for status checks only.
- Turn the check off per app to show a gray dot.

> [!TIP]
> Checks run from the Dashy server, not your browser. Inside Docker, `localhost` means the Dashy
> container itself, so use your server's LAN IP or hostname in app URLs.

## Configuration

Dashy is configured with environment variables:

| Variable | Default | Description |
|---|---|---|
| `NUXT_DATA_FILE` | `./data/dashboard.json` (`/app/data/dashboard.json` in Docker) | Where the data file lives. Icons are stored in an `icons/` folder next to it. |
| `NUXT_STATUS_INTERVAL` | `60` | Seconds between status check rounds (minimum 10). |
| `PORT` | `3000` | Port to listen on. |
| `HOST` | `0.0.0.0` | Address to listen on. |

## Data and backups

Everything lives in the data folder:

```
data/
├── dashboard.json   # groups and apps
└── icons/           # stored icon files, named by content hash
```

Back up the whole folder. `dashboard.json` is plain, readable JSON that you can edit by hand
while Dashy is stopped. Icon files no app uses any more are cleaned up automatically after an hour.

## Security

- **Content Security Policy:** scripts run only from Dashy itself, using a fresh nonce per request.
  Images load only from Dashy. Framing is blocked. HSTS and `upgrade-insecure-requests` are
  deliberately off so Dashy keeps working over plain `http://` on a LAN.
- **CSRF protection:** requests that change data are rejected when the browser marks them as
  coming from another website. Command-line clients like `curl` aren't affected.
- **No CORS headers**, so other websites can't read your dashboard through your browser.
- **Sandboxed SVGs:** stored icons are served with their own restrictive policy, so an SVG can't
  run scripts even when opened directly.
- **Validated uploads:** file types are detected from their contents, and size is capped at 1 MB.

Behind a reverse proxy, forward the `Host` header (or set `X-Forwarded-Host`) so the CSRF check
recognizes requests from Dashy's own page.

## Development

Requires Node.js 22.21+ or 24.11+.

```bash
npm install
npm run dev          # http://localhost:3000, with hot reload
npm run lint         # ESLint (npm run lint:fix to fix)
npm run typecheck    # vue-tsc
npm run build        # production build in .output/
```

Built with [Nuxt 4](https://nuxt.com), [Tailwind CSS 4](https://tailwindcss.com),
[Nuxt Icon](https://github.com/nuxt/icon) and [nuxt-security](https://nuxt-security.vercel.app).

```
app/          Vue frontend (pages, components, composables)
server/
  api/        REST API
  routes/     stored icon serving (/icons/:id)
  middleware/ CSRF protection
  plugins/    status checker, icon migration and cleanup
  utils/      JSON store, status checks, icon handling, validation
shared/       types shared by frontend and server
```

The repo's `docker-compose.yml` builds the image from source, which is useful for testing changes.

### API

The UI uses a small JSON API that you can also script against. See [docs/api.md](docs/api.md).
