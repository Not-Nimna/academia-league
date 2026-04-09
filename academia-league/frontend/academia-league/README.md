This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

### Activity and notifications vs the API

- **`/activity`** uses **`GET /api/v1/activity`**: approved submissions where **you** are the submitter (`submitted_by`) and you have a **league membership** for that assignment’s league. It is not the same as the notification bell.
- **Notifications (bell)** use **`GET /api/v1/notifications`**: rows in the `notifications` table for your **`user_id`** only. If the request fails, the UI shows an error and **Retry** (no mock data).

By default the app calls **`/api/v1/...` on the same host as the Next server**; `next.config.ts` rewrites those requests to the Express API (local default **`http://127.0.0.1:5001`**). Ensure the backend is running (e.g. Compose maps it to host port **5001**). Only set **`NEXT_PUBLIC_API_BASE_URL`** in [`.env.example`](.env.example) if you need the browser to talk to the API directly instead of through that proxy.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
