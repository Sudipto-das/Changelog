# Commit → Changelog

AI-powered tool that turns raw GitHub commits into a clean, categorized
changelog (Features / Fixes / Breaking Changes) — generated live with
Claude and streamed to the UI token-by-token, like ChatGPT.

## Stack

- **Backend:** Node.js, Express, Anthropic SDK (streaming), GitHub REST API
- **Frontend:** React (Vite), Server-Sent Events consumed via `fetch` + `ReadableStream`

## Why this project

Small, self-contained, and solves a real annoyance (writing release notes
by hand). It's also a good excuse to pick up two skills that don't show up
in typical CRUD apps: **LLM API integration** and **streaming responses**.

## Setup

### 1. Backend

```bash
cd backend
cp .env.example .env
# add your ANTHROPIC_API_KEY in .env (get one at console.anthropic.com)
npm install
npm run dev
```

Runs on `http://localhost:5000`.

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

Runs on `http://localhost:5173` (Vite default).

### 3. Try it

Use any public repo. Example values:

- Owner: `facebook`
- Repo: `react`
- Base: `v18.2.0`
- Head: `v18.3.0`

## How it works

1. Frontend sends `{ owner, repo, base, head }` to `POST /api/changelog`.
2. Backend calls GitHub's `compare` API to get the raw commit list.
3. Backend sends those commits to Claude with a prompt that asks for a
   categorized Markdown changelog, and streams the response back to the
   client as Server-Sent Events.
4. Frontend reads the stream chunk-by-chunk and appends text as it arrives.

## Possible extensions (if you want to push it further)

- Deploy backend on Render/Fly.io, frontend on Vercel — full live demo link
- Cache changelogs by `owner/repo/base/head` in Redis or Mongo
- Add a "copy as Markdown" / "download" button
- Swap raw commit messages for full PR diffs for richer summaries

## CV / portfolio bullet points

- Built a full-stack tool that generates categorized release notes from
  GitHub commit history using the Claude API, with real-time streaming
  output via Server-Sent Events
- Integrated GitHub's REST API and an LLM API in a single Express backend,
  designing a prompt that reliably returns structured Markdown output
- Implemented token-by-token streaming UI in React using the Fetch
  Streams API, without any external state-management library
