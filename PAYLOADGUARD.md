# Meridian development from a phone

This optional manual workflow uses the OpenAI Responses API directly. It runs on GitHub Actions. No ZIP, Codex login or GitHub personal token is needed. It is a one-request patch generator with a test gate. It does not run an interactive coding agent.

1. In the [OpenAI Platform](https://platform.openai.com/settings/organization/billing/overview) verify that the selected organisation is PayloadGuard and the credit grant is active. Choose a dedicated project in that organisation. Create a [project key](https://platform.openai.com/api-keys) with permission to create Responses using gpt-5-mini. Never paste it into a prompt.
2. In [GitHub Actions secrets](https://github.com/SDarkVader/The-Grandfather-Paradox/settings/secrets/actions/new), create PAYLOADGUARD_API_KEY with the key as its value. Limit repo write access to people you trust with that secret. Anyone who can change workflows can potentially use repository secrets.
3. Open [Meridian development](https://github.com/SDarkVader/The-Grandfather-Paradox/actions/workflows/meridian.yml) as SDarkVader. Choose Run workflow on main. Check mode runs the build and regressions without an API call. It reports presence of a key only. Start a fresh dispatch each time. Re-runs are skipped.
4. Choose edit and keep the other defaults for the isolated Chapter II ticket. Subsequent tasks need a specific public description and paths separated by spaces. For example, use game.js game.html for a focus adjustment. The workflow reads the latest main at dispatch plus the specified sources. New files are restricted to chapter2/. Keep all inputs public-safe. Source files and task text go to OpenAI. The proposal and job logs can be visible publicly.
5. Inspect the run summary. A passing edit creates a new meridian/task-… branch. Review the diff and create a pull request using the comparison link. Merge only after playtesting. The existing Pages setup publishes merged game changes. A separate new request starts from main, so merge or incorporate earlier work first.

One edit requests up to 8,000 output tokens. Even a rejected proposal or failed test can consume API credits. Check [usage](https://platform.openai.com/usage) for the correct project after the first edit. This workflow cannot enforce grant-only billing. Paid balances or account billing can apply after the grant runs out. GitHub Actions billing is separate. Delete the repository secret and revoke the key to disable edits.

If the first job is skipped, check the owner, main branch and fresh dispatch. If API access fails, check the selected project and model permission. No branch is pushed for an invalid response or failing checks. A successful check does not validate the API balance or physical device behaviour.

Probe mode sends only “Reply only OK” to gpt-5-mini, capped at 128 output tokens. A successful response verifies API access. Check organisation usage separately for billing.
