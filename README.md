# EGLC Weather Fetcher

Fetch and compare the **daily high temperature forecast** for **London City Airport (EGLC)** from multiple weather providers in a single UI.

- **Frontend**: Next.js (App Router) + React + TypeScript + Tailwind
- **Backend**: Next.js Route Handler at `GET /api/weather`
- **Behavior**: Each provider is queried in parallel; missing API keys show an error card, but the app still runs.

## Run locally

### Prereqs

- **Node.js**: a recent LTS version recommended
- **pnpm** (recommended): `npm i -g pnpm`

### Install & start

```bash
pnpm install
pnpm dev
```

Then open `http://localhost:3000`.

### Production build

```bash
pnpm build
pnpm start
```

## Configuration (API keys)

This project reads API keys from environment variables on the server (Next.js). Create a file named `.env.local` in the project root:

```bash
touch .env.local
```

Add any/all of the following (only the ones you set will work):

```bash
# MyWeather2 (MyWeatherTool)
MYWEATHER2_KEY="..."

# AccuWeather
ACCUWEATHER_KEY="..."

# Met Office DataHub (Site Specific API)
METOFFICE_CLIENT_ID="..."
METOFFICE_CLIENT_SECRET="..."

# Weather Underground (IBM Weather Company Data API)
WUNDERGROUND_KEY="..."
```

Restart `pnpm dev` after changing env vars.

## What it does

1. The homepage renders a single component (`WeatherFetcher`) with a “Fetch Weather Data” button.
2. Clicking fetch calls `GET /api/weather`.
3. The API route queries these sources (in parallel):
   - MyWeather2 (MyWeatherTool)
   - AccuWeather
   - Met Office DataHub (EGLC point)
   - Met Office DataHub (Central London point)
   - Weather Underground (IBM Weather API)
4. The UI shows a card per source, plus an average across successful sources.

## Project structure

- `app/page.tsx`: homepage (renders `WeatherFetcher`)
- `components/weather-fetcher.tsx`: main UI + SWR fetch call to `/api/weather`
- `app/api/weather/route.ts`: server-side fetchers for each provider and merged response
- `components/weather-card.tsx`: display of per-provider result

## API

### `GET /api/weather`

Returns:

- `location`: `{ name, icao, latitude, longitude }`
- `results[]`: one entry per provider with `status`, `highTemp`, and `error` (if any)
- `timestamp`: server timestamp for the overall fetch

## Notes

- Keys live in `.env.local` (don’t commit it).
- If a provider key is missing, you’ll see an “API key not configured …” error for that provider.

