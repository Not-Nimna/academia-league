This frontend is a [Next.js](https://nextjs.org) web app first. Electron is optional and only runs when you explicitly use the Electron scripts.

## Getting Started

Install dependencies first:

```bash
npm install
```

Start the normal web frontend in development mode:

```bash
npm run dev
```

That is the default local workflow and matches the web app flow used by Docker.

If you want the browser-only alias explicitly, you can also run:

```bash
npm run dev:web
```

## Optional Electron Run

Start the desktop app in development mode only when you want the Electron shell:

```bash
npm run electron:dev
```

That command starts a separate Next dev server and launches Electron against `http://127.0.0.1:3002` by default, so it does not collide with the normal web frontend on `3000`.

## Production Desktop Run

Build the Next app:

```bash
npm run electron:build
```

Then start Electron against the production Next server:

```bash
npm run electron:start
```

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

### Activity and notifications vs the API

- **`/activity`** uses **`GET /api/v1/activity`**: approved submissions where **you** are the submitter (`submitted_by`) and you have a **league membership** for that assignment’s league. It is not the same as the notification bell.
- **Notifications (bell)** use **`GET /api/v1/notifications`**: rows in the `notifications` table for your **`user_id`** only. If the request fails, the UI shows an error and **Retry** (no mock data).

By default the app calls **`/api/v1/...` on the same host as the Next server**; `next.config.ts` rewrites those requests to the Express API (local default **`http://127.0.0.1:5001`**). Ensure the backend is running (e.g. Compose maps it to host port **5001**). Only set **`NEXT_PUBLIC_API_BASE_URL`** in [`.env.example`](.env.example) if you need the browser to talk to the API directly instead of through that proxy.

## Web vs Electron

- `npm run dev`, `npm run build`, and `npm run start` are the normal web frontend commands.
- Docker uses the normal web frontend path, not Electron.
- Electron is opt-in through `npm run electron:dev` or `npm run electron:start`.

## Electron Structure

- `electron/main.cjs` creates the native desktop window.
- `electron/preload.cjs` exposes a small safe bridge to the renderer.
- `scripts/electron-dev.mjs` runs Next and Electron together for local development.
- `scripts/electron-start.mjs` runs the production Next server and Electron together.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
