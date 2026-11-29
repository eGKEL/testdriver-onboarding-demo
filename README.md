# TestDriver onboarding demo

**Application screening demo prepared with Codex.** This is a newly created, small demonstration app for trying the TestDriver GitHub application. It is not a past employer project, production product, or claim of previous customer work.

## Run locally

Requires Node.js 20 or newer. There are no runtime packages to install.

```sh
npm start
```

Open `http://localhost:3000`. The server binds to `0.0.0.0` so a sandbox browser can reach it. `PORT` and `HOST` can override the defaults, for example:

```sh
HOST=127.0.0.1 PORT=3001 npm start
```

`npm run dev` starts the same server. `npm run check` checks JavaScript syntax.

## What the app does

- Starts with three fictional sample tasks, one already completed.
- Adds tasks, marks them complete or active, and deletes them.
- Filters the list by All, Active, or Completed.
- Shows counts and completion progress.
- Preserves changes in browser local storage; **Reset demo** restores the sample data.

There is no account system, database, analytics, external API, remote asset, or secret. Test data stays in the browser. The Node server serves only the `public` directory and rejects path traversal and unsupported HTTP methods.

## Suggested test flow

1. Select **Reset demo** to make the starting state predictable.
2. Enter `Verify release checklist` in **New task** and select **Add task**.
3. Confirm the task appears and the total is four.
4. Mark that task completed.
5. Select **Active** and confirm that completed task is absent.
6. Select **Completed** and confirm it is present.
7. Delete `Verify release checklist` and confirm the count returns to three.
8. Reload and confirm the deletion persisted, then reset the demo.

These are proposed checks, not a claim that TestDriver has already run them. Record the actual agent output, test results and recording after an explicitly approved installation.

## Source files

- `server.mjs`: small Node static server with path validation and security headers.
- `public/index.html`: accessible task-list interface.
- `public/app.js`: task state, filters, actions and browser persistence.
- `public/styles.css`: responsive layout and controls.
- `package.json`: start/dev/syntax-check commands, without dependencies.

## Integration scope and disclosure

This repository contains only this newly prepared screening sample. It is not previous employment or customer work. Any TestDriver GitHub App installation should be restricted to this repository; no private projects, employer code, secrets or real contact details are required.

The suggested checks above are a test plan, not a claim that TestDriver has run them. Actual agent results should be recorded separately after the integration is authorized and used.
