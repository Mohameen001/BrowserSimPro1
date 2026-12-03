# BrowserSim Pro — Web-first project

BrowserSim Pro is being developed as a browser-based website. The deployable website lives in the `web/` directory.

## Deploy the website with Vercel

1. Import this GitHub repository into Vercel.
2. Select the `web` directory as the **Root Directory** in Vercel project settings.
3. Use the Vite framework preset. The project includes the build configuration.
4. Add the server-side environment variables `RUNNER_URL` and `RUNNER_API_KEY` after the Playwright runner is hosted.
5. Deploy the `web-first` branch.

## Architecture

- **Website:** React + Vite in `web/`, hosted on Vercel.
- **API proxy:** Vercel functions in `web/api/`. The private runner key stays on the server.
- **Browser engine:** Existing Express + Playwright service in `backend/`, hosted separately on a persistent container-capable service.

The Playwright runner is not a Vercel serverless function. It launches browser engines and requires a persistent/container-capable runtime. Configure `API_KEY` and `TARGET_ALLOWLIST` on the runner host. Only authorized domains on that allowlist can be tested.

## Legacy Android source

The previous Android Studio source is retained in `app/` and the Gradle files as a backup. Android APK automation has been removed from the `web-first` branch. Vercel must use `web/` as its Root Directory, so it builds only the website.

See [web/README.md](web/README.md) for frontend setup and [backend/README.md](backend/README.md) for runner setup.
