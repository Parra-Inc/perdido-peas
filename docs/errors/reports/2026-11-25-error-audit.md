---
title: Perdido Peas error audit
date: 2026-11-25
window: 2026-11-23T16:17Z to 2026-11-25T16:17Z
workers: perdido-peas-web-production
layers: invocations, logs, zone, grafana
layers_failed: none (grafana-errors.mjs lacked the exec bit and was run via `node` on the same path; output unchanged)
layer2_warnings: none (the collector emitted one `!` Grafana coverage-gap line, not a `!!!` layer-2 warning)
logs_truncated: false (2-day window, well inside the 7-day Workers Logs retention)
data: ./2026-11-25/
---

# Perdido Peas error audit

**Verdict in three sentences.** Production is clean: `perdido-peas-web-production` served 9 requests over the 2-day window with 0 errors on the one deployed version `340ca2eb`, and Cloudflare Workers Logs (exact, no groups), Grafana Loki (9 `info` lines, 0 error, 0 warn) and Grafana traces (9 `GET` server calls, 0 errors) agree. The app is a static children's picture-book site on Next.js/OpenNext Workers that serves only on `*.workers.dev`, so it has no custom-domain zone and edge 5xx (layer 3) does not cover it. There is nothing to fix; the one caveat is that Grafana history starts at 2026-11-24T03:00Z, about 35 hours into the window, so the Grafana view of the first part of the window is unknown (Cloudflare layers 1 and 2 cover the whole window and are clean).

## Numbers

| | This run | Last run (2026-11-16, 3d) |
| --- | --- | --- |
| Worker errors (layer 1, deployed versions) | 0 | 0 |
| Error rate (deployed versions) | 0.000% of 9 | 0.000% of 6 |
| Versionless failures (local dev, excluded) | 0 | 0 |
| Distinct error groups (layer 2) | 0 | 0 |
| Log events (layer 2) | 0 error-level (Cloudflare Workers Logs: 0 groups, exact, not truncated; Grafana Loki: 9 lines, all `info`, 0 error/warn) | 0 error-level (6 lines `info`) |
| Edge 5xx (layer 3, whole UTC days) | n/a: no custom-domain zone (serves on `*.workers.dev`; not in `zone.json`) | n/a: no custom-domain zone |
| Grafana alerts firing / pending (G1) | 0 / 0 (app's own "Perdido Peas" folder: 1 rule, healthy) | 0 / 0 |
| Grafana 5xx by path, top path (G2) | 0 (9 lines, 0 fivexx, no error groups) | 0 |
| Error spans (G3 spanmetrics; job-canceled apart) | 0 of 9 `GET` server calls | 0 of 6 |
| GA `exception` events | n/a: no GA tag on this site | n/a |
| Crashlytics fatals / ASC TF crashes | n/a: web-only app, no iOS target | n/a |

"Last run" is filled from `2026-11-16-error-audit.md`. Both runs land on severity noise; the request count rose only because this window has 2 days of traffic and the last run had 3 days of lower volume on the same version.

## Fix now

Nothing. No errors were observed on any layer, so there is no file-level finding to place. The list is not padded with findings that could not be mapped to a repo path.

## Batch

Nothing. No real-but-cheap issues surfaced.

## Deliberately skipped

- **`clientDisconnected`**: 0 rows for this worker (`invocations.json` shows only `success` for `perdido-peas-web-production`). Nothing to skip this run.
- **Versionless layer 1 failures** (empty `scriptVersion`, local `wrangler dev` under the production Worker name): `workers[].versionless` is `{requests: 0, errors: 0, onlyTraffic: false}`. Nothing to exclude; all 9 requests are on the single deployed version `340ca2eb-5d2a-41b5-8b4c-5170a1a5af7b`.
- **Account-wide rows for other workers** (girl-math, blueprint, revenue-hog, hostbird and others in `invocations.json`): filtered out by the collector, not part of this app's result.
- **Fleet-wide Grafana `Fleet` folder** (1 firing or pending elsewhere in the account): not scoped to this app, so it is not reported here. The app-scoped figures are 0 firing and 0 pending.

## Blind spots

What this audit could not see:
- **Grafana history starts mid-window.** The collector's single `!` line: `Grafana history starts mid-window, so earlier is unknown, not clean: perdido-peas-web-production (2026-11-24T03:00:00Z)`. The window opened 2026-11-23T16:17Z, so Loki and trace data for roughly the first 35 hours are not in Grafana. Cloudflare invocations (layer 1) and Workers Logs (layer 2) cover the full window and are clean, so this is a Grafana-export gap, not an unmonitored app.
- **Edge 5xx (layer 3) does not cover this app.** `perdido-peas-web-production` serves on `*.workers.dev` (`workers_dev: true` in `web/wrangler.jsonc`, custom route still commented out), and none of the zones in `~/Developer/Repos/docs/errors/reports/2026-11-25/zone.json` belong to it. Account-wide discovery ran whole UTC days from 2026-11-23T00:00Z to 2026-11-25T16:13:53Z (`zone.coverage`: 16.2 hours before the window, 0 hours after). Edge-level 5xx for this app's `workers.dev` traffic is therefore unmeasured, as on every prior run.
- **Workers with observability disabled**: none for this app. `web/wrangler.jsonc` keeps observability on, and traces and logs export to Grafana Cloud (`notExported: []`).
- **Layer 2 warnings**: none (no `!!!`). `logs.json` returned `ok: true`, `exact: true`, `scoped: true`, 0 groups, empty `warnings`, so Workers Logs is clean rather than unknown. No manual Workers Logs query (`logs-manual.json`) was needed.
- **Layer 2 counts marked `~`**: none; the figures are exact (`slices.querySampled: 0`, `storedSampled: 0`).
- **Layer 2 truncation**: none. `truncated: false`, `effectiveFrom` equals the window start.
- **Build and deploy failures**: not covered (the cloudflare-builds MCP needs OAuth in this session). Deploy context from git: the live version is still `340ca2eb`, the same as the 2026-11-16 audit. The last commit touching `web/` is `646f690` (2026-10-23, Grafana export, #8), so no deploy boundary falls inside this window.
- **GA**: no gtag or analytics tag on this site, so client-side JS exceptions are not captured.
- **Crashlytics / TestFlight**: not applicable; there is no iOS target.
- **Collector note**: `grafana-errors.mjs` was not executable and was run with `node`; the run completed with `ok: true` on every section, so this is an environment nit, not missing data.

## Outcome

Not applicable. Severity is noise and no fix is being shipped, so there is no before/after to verify.
