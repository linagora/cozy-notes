# Writing Notes E2E specs

- Place specs in `tests/<feature>.spec.ts`. Prefix cross-instance sharing specs with `z-`, as in Drive.
- Import `test`, `expect`, and `stamp` from `helpers/fixtures.ts`. Use the authenticated `aliceNotes`, `bobNotes`, or `charlieNotes` fixtures and stamp note names so tests can run together.
- Keep selectors in `pages/*Page.ts`. Read visible app labels with `t()` from `helpers/i18n.ts` and escape literal names used in regular expressions.
- Seed notes through `helpers/stack.ts`. Exercise sharing through the UI and the delivered email with `shareNoteByEmail()` from `helpers/sharing.ts`.
- Use Playwright assertions to wait for visible changes. Read account URLs and email addresses from the fixtures so each worker can use its own instances.

See the [E2E guide](../docs/e2e.md) for commands and CI runs.
