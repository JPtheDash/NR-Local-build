---
name: dev-servers
description: >
  Start the dev server(s) for this project. Use when the user wants to run the app locally,
  start the Next.js dev server, or launch Storybook. Triggers on: "start dev", "run the app",
  "open storybook", "start storybook", "pnpm dev", "pnpm storybook", or any request to bring
  up a local development server.
---

# Start Dev Servers

Start the requested development server(s) for this project in the background and report when ready.

## Available Servers

| Command          | Script                        | Port                        |
| ---------------- | ----------------------------- | --------------------------- |
| `pnpm dev`       | `pnpm --filter web dev`       | random (via `PORT` env var) |
| `pnpm storybook` | `pnpm --filter web storybook` | random (via `--port` flag)  |

## Argument Parsing

- `/dev-servers` or `/dev-servers all` or `/dev-servers both` → start both servers (default)
- `/dev-servers web` → start the Next.js dev server only
- `/dev-servers storybook` → start Storybook only

## Execution Steps

1. **Parse args** to determine which server(s) to start.

2. **Pick a random port** for each server that will be started. Run `.claude/scripts/random-port.sh` once per server. Pick independently so they don't collide.

3. **Start each server** using the Bash tool with `run_in_background: true`, passing the chosen port:
   - Dev server: `PORT=<port> pnpm dev`
   - Storybook: `pnpm --filter web exec storybook dev -p <port> --no-open` (must use `exec` to bypass the hardcoded `-p 6006` in the workspace script — passing args via `--` causes a "too many arguments" error; `--no-open` suppresses Storybook's built-in browser launch so our watcher handles it instead)

4. **Open the browser automatically** once each server is ready. For each server, start a background watcher using the Bash tool with `run_in_background: true`:

   ```
   .claude/scripts/open-when-ready.sh <port>
   ```

   This polls until the port is accepting connections, then opens the URL in the default browser.

5. **Report** the command(s) started and their actual URLs immediately. Do not wait for the servers to fully boot before responding — they run in the background.

## Output Format

After launching, respond with a short message like:

```
Started in the background:
- **Dev server** (`pnpm dev`) → http://localhost:4521
- **Storybook** (`pnpm storybook`) → http://localhost:7803
```

Use the actual randomly chosen ports in the URLs. Adjust to list only the server(s) that were actually started.

## Notes

- Both servers run in the same monorepo under the `web` workspace.
- The dev server runs Next.js; changes to `apps/web` hot-reload automatically.
- Storybook watches component files; changes to stories and components hot-reload.
- If a port is already in use, the server will either error or increment the port — mention this if the user reports a connection issue.
