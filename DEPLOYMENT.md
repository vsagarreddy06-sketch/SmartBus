# GIST SmartBus deployment

## Environment

Set these variables on Render or another Node.js host:

- `JWT_SECRET`: required in production; use at least 32 random characters.
- `JWT_EXPIRES_IN`: optional session duration, for example `8h`.
- `CORS_ORIGIN`: comma-separated HTTPS frontend origins.
- `NODE_ENV=production`
- `PORT`: supplied automatically by Render.
- `DATA_DIR`: optional writable persistent disk path.

The application currently provides persistent JSON-file storage when `DATABASE_URL` is unset. Mount a persistent disk and set `DATA_DIR` to the mounted path in production. Do not rely on ephemeral local disks.

PostgreSQL is the preferred deployment database. Set `DATABASE_URL` and run:

```bash
psql "$DATABASE_URL" -f database/migrations/001_initial_schema.sql
```

The migration adapter is prepared in `database/migrations/001_initial_schema.sql`. When PostgreSQL is configured, complete the store adapter before production cutover. The server must not silently switch between storage implementations.

## Render

Build: `npm ci && npm run build`

Start: `node server/index.js`

Health check: `/api/health`

Enable HTTPS and set `CORS_ORIGIN` to the HTTPS public origin.

## Backup and recovery

For JSON storage:

1. Periodically copy `${DATA_DIR}/smartbus-state.json`.
2. Before restore, stop the server.
3. Replace the state file and restart.
4. Verify `/api/health`.

For PostgreSQL:

```bash
pg_dump "$DATABASE_URL" --format=custom --file=gist-smartbus.dump
pg_restore --clean --if-exists --dbname="$DATABASE_URL" gist-smartbus.dump
```
