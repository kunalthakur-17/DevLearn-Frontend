# DevLearn Frontend (Next.js + TypeScript + Tailwind CSS)

Standalone frontend application for the **DevLearn** educational blogging platform.

## Features
- Browse programming tutorials, technical articles, interview prep guides, and downloadable study resources **without registration**.
- Full search & filtering by topic, content type, and sort order.
- Visitor comments directly on articles (no login required).
- Responsive layout with persistent **Dark / Light theme** toggle.
- Secure **`/admin`** dashboard to manage articles, categories, uploaded study files, and visitor comments.

## Local Setup

```bash
npm install
npm run dev
```

Open `http://localhost:3000` (and `http://localhost:3000/admin` for the admin dashboard).
Make sure `devlearn-backend` is running on `http://localhost:8000` (or configure `NEXT_PUBLIC_API_URL` in `.env.local`).
