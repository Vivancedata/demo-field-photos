---
name: verify
description: Boots the field-photos Next.js demo with `next dev`, checks the page renders and that POST /api/extract answers (503 without an API key, a job match with one).
---

# Verify demo-field-photos

One page (`/`) and one route (`POST /api/extract`). `docs/feature-map.md` lists every visitor-facing feature and how to check it.

## Install

```bash
npm ci
```

## Boot and probe

```bash
npx next dev -p 3151 &
curl -s localhost:3151/ | grep -o '<title>[^<]*</title>'
curl -s -w '\n%{http_code}\n' -X POST localhost:3151/api/extract \
  -H 'content-type: application/json' -H 'origin: http://localhost:3151' \
  -d '{"text":"framing done at Harwood St","jobs":"JOB-4471 | Harwood St duplex reframe"}'
```

Expected without `ANTHROPIC_API_KEY` (the default; nothing is billed):

```
<title>Field photos demo — Vivancedata</title>
{"error":"The demo is offline: ANTHROPIC_API_KEY is not configured on the server. Set it in the project environment and redeploy."}
503
```

With a real key in `.env.local` (`cp .env.example .env.local`), the POST returns 200 and JSON naming `JOB-4471`. That path calls the paid Anthropic API; only run it when the change touches extraction.

## Browser smoke

`npm run build && npm run test:e2e` runs the Playwright smoke test against `next start` on 127.0.0.1:4317. No key needed.

## Stop

`kill %1` (or Ctrl-C in the terminal running `next dev`).
