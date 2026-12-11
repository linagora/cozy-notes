# Notes end-to-end tests

Use the Node version from `.nvmrc`, Yarn Classic, and Docker with Compose v2.

```sh
yarn install --frozen-lockfile
yarn e2e:setup
yarn e2e
```

Playwright builds Notes if `build/manifest.webapp` is missing. Run `yarn build` after changing the app. Each run starts a Compose project for this checkout, using loopback ports for the stack and Mailpit. The default run removes its containers and volumes on exit.

To test a particular stack build, set `COZY_E2E_STACK_IMAGE` to its image tag before starting a fresh runtime.

| Command | Use |
| --- | --- |
| `yarn e2e z-note-email-sharing` | Run the invitation and recipient-list spec |
| `yarn e2e:debug z-note-collaboration` | Step through the two editors in Chromium |
| `E2E_WORKERS=2 yarn e2e` | Run both specs in parallel with separate accounts |
| `yarn e2e:persist` | Keep the runtime and reuse it on subsequent persistent runs |
| `yarn e2e:reset` | Recreate this checkout’s persistent runtime and run the suite |
| `CI=1 yarn e2e` followed by `yarn e2e:report` | Generate and open the HTML report locally |

Each worker gets fresh accounts, including when it retries a test or reuses a runtime. Mailpit captures invitations sent by the stack. The recipient follows the link from the message and opens the shared note from their own Notes list.

GitHub Actions runs **Notes E2E** nightly at 03:00 UTC, on manual dispatch, and on pull requests labeled `e2e`. On failure, download `playwright-report-notes` for the HTML report or `playwright-traces-notes` for traces and screenshots. See the [spec conventions](../e2e/AGENTS.md) when adding coverage.
