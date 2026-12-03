# BrowserSim Pro Web Workspace
React + Vite frontend deployed on Vercel. The existing Express + Playwright runner remains a separate persistent service.

## Local development
```bash
npm install
npm run dev
```

## Vercel
Set the Vercel project's **Root Directory** to `web`. The included configuration builds the Vite app into `dist`.

Add these server-side environment variables in Vercel:
- `RUNNER_URL`: HTTPS URL of the deployed Playwright runner.
- `RUNNER_API_KEY`: the same private key configured as `API_KEY` on the runner.

Never expose the runner key in frontend code or a `VITE_*` variable.

The runner must also have `TARGET_ALLOWLIST` configured with domains you are authorized to test.