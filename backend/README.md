# BrowserSim Pro backend

1. Copy `.env.example` to `.env`.
2. Set a long random API_KEY and TARGET_ALLOWLIST to exact domains you own or may test.
3. Build and run with Docker: `docker build -t browsersim-runner .` then `docker run --env-file .env -p 3000:3000 browsersim-runner`.
4. Configure the Android app with this backend's HTTPS URL and the same API key.

This backend must run on a persistent container host. It is not a Vercel serverless function. Job history is in memory and is cleared on restart. Optional proxy values are fixed backend environment secrets; they are not exposed in the Android app. Desktop Edge requires a Windows runner with Edge installed.
