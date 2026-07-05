# SeeDanceFrontend

Clean frontend repository for the SeeDance executor and manager UI rebuild.

The backend contract lives in SeeDanceBackend and is exposed through /api/v1. This repo should not import backend internals or copy the legacy monolithic UI structure.

## Development

1. npm install
2. cp .env.example .env
3. npm run dev

Set VITE_API_BASE_URL to the backend origin, for example http://127.0.0.1:8787.

## API boundary

- Use /api/v1 only.
- Keep frontend request types aligned with the backend contract.
- Add new UI screens without depending on legacy /api routes.
