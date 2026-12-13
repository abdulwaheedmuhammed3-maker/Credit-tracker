# Runtime feature flag demo

A tiny Node.js dashboard with a `paymentReminder` feature flag. The flag defaults to off. The application reads `flag.json` on every API request, so an authorized setting change updates behavior without rebuilding or redeploying application code.

## Run locally

Requirements: Node.js 18 or later.

```sh
$env:ADMIN_TOKEN = "choose-a-long-random-secret"
npm start
```

Open http://localhost:3000. The dashboard hides the payment reminder by default. Enter the admin token and choose Turn on or Turn off. The flag is stored in `flag.json`.

For a hosted multi-instance service, put `FLAG_FILE` on shared persistent storage or replace the file adapter with a shared feature-flag service. Never use local container storage as the shared source of truth across multiple instances. Set `ADMIN_TOKEN` through the host's secret manager; do not commit it. The demo endpoint uses bearer-token authentication and is intended as a small teaching example, not a complete admin system.

## Test

```sh
npm test
```

The tests cover the default-off state, the enabled state, runtime switching without a server restart, disabling, and rejection of an unauthorized change.

## One-page rollout plan

**Feature:** payment reminder card on the account dashboard.

**Who sees it first:** Keep the flag off in production. Turn it on for staff accounts only for one day. If error rates, page latency, or support reports stay normal, enable it for 5% of users for a day, then 25%, then all users. Use account cohorts or a flag service targeting rule if this is expanded beyond the single-instance demo.

**What to watch:** Dashboard/API 5xx rate, page load time, JavaScript errors, admin flag-write failures, and user feedback. Compare each measure with the hour before rollout. Pause expansion if 5xx increases by 0.5 percentage points, p95 page load rises by more than 10%, or several users report a broken dashboard.

**How to turn it off at 2am:** Open the dashboard admin section, enter the production admin token from the approved secret manager, and select **Turn off**. Verify `/api/summary` returns `paymentReminder: false` and the card disappears after refresh. If the endpoint is unavailable, set `paymentReminder` to `false` in the configured shared flag store or `FLAG_FILE`, then recheck the API. Escalate if the off state does not take effect within one minute. No code deploy or service restart is required. Keep the feature code and flag in place until the incident is resolved; then remove the flag and gated code in a separate cleanup release.

**Owner and escalation:** The on-call engineer owns the switch and records the time, cohort, and dashboard metrics. If the flag store is unhealthy, leave the application default-off and page the service owner.


