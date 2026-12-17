# Fishing Writer

A fishing-themed typing game built with Svelte 5, Vite, Tailwind CSS, and Firebase.

## Run Locally

**Prerequisites:** Node.js

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env` and fill in your Firebase configuration values (`VITE_FIREBASE_*`).
3. Start the dev server:
   ```bash
   npm run dev
   ```

## Deployment

Configured for Netlify via `netlify.toml` (`npm run build` -> `dist`). Configure the `VITE_FIREBASE_*` environment variables in your Netlify site settings.
