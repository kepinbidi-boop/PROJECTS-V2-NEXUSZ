# Otaku Archive

A personal anime, manga, and light-novel archive. Built as a mobile-responsive static web app for the first MVP.

## Current MVP
- Browse and search public anime/manga catalogue metadata via Kitsu's public JSON:API.
- Save titles into a personal library and track status/progress.
- Write, edit, and delete personal reviews.
- Keep a diary and create custom collections.
- View personal statistics.
- Export/import a local JSON backup.
- Responsive desktop/mobile navigation.

## Important limitations
- This first deployment stores user data in the current browser's localStorage. It does **not** provide accounts, cross-device synchronization, shared social feeds, or cloud backup yet.
- Light novels can be added manually. The public Kitsu catalogue is queried for anime and manga only.
- Kitsu API responses are requested on demand; this app does not bulk-download or use the API as a backup store.
- Kitsu controls availability and rate limits. The application is independent and is not affiliated with Kitsu.

## Run locally
Open \`index.html\` through a local static web server (not file://) for service-worker testing. No build step is required.

## Data source
Kitsu public API documentation: https://hummingbird-me.github.io/api-docs/

## Project
- Branch: \`otaku-archive-v1\`
- Directory: \`otaku-archive/\`
- Developer credit shown in product: Narevv
