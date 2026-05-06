# Practice 24: Control Work 4

Unified laptop store project that combines practices 19-23.

## What Is Included

| Practice | Feature |
| --- | --- |
| 19 | PostgreSQL client management |
| 20 | MongoDB client management |
| 21 | JWT roles and Redis cache |
| 22 | Nginx load balancing |
| 23 | Docker Compose deployment |

## Start

```bash
npm start
```

Default URL:

```text
http://localhost:3024
```

## Docker Start

```bash
docker compose up --build -d
```

The container uses `host.docker.internal` to check practices 19-23 running on the host machine.

## Notes

The site checks the status of the already running practice services:

- `http://localhost:3000` for practice 19
- `http://localhost:3020` for practice 20
- `http://localhost:3021` for practice 21
- `http://localhost:3022` for practice 22
- `http://localhost:3023` for practice 23

If one service is offline, the unified dashboard will show it as offline.
