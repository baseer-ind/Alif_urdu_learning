# Monitoring and bug reports

Every part of this runs free. It collects nothing from learners beyond what the privacy page states.

## What watches the live site

| Signal | Where | Catches |
|---|---|---|
| **Live check**, hourly | `.github/workflows/live-check.yml` | Site down, a broken page, the offline page or service worker or audio missing, paid speech no longer refused, a review-only lesson accidentally exposed. On failure it opens one issue titled "Live check failing on alif.arusa.app" (later failures comment on it), and GitHub emails the repository's watchers. **Owner:** make sure you watch the repository (Watch → All activity, or at least Issues). |
| **Deploy check**, each deploy | "Check production" step in `deploy.yml` | A deploy that doesn't serve: home not 200, or speech not 503 |
| **Cloudflare Web Analytics** | Cloudflare → Analytics & Logs → Web Analytics → alif.arusa.app | Visits, top pages, referrers, countries, browsers, and Core Web Vitals (LCP, INP, CLS) from real learners' devices |
| **Worker metrics** | Cloudflare → Workers & Pages → `baseer-ind-alif-urdu-learning` → Metrics | Server errors (5xx), request volume, CPU time |
| **Learner reports** | feedback@arusa.app (Profile → Send us feedback, or `/feedback`) | Everything the checks cannot see: wrong content, confusing steps, device-specific bugs, a script error on one phone |

Not collected, by design: browser-side script errors and any per-learner behaviour. Alif has no error-reporting service and no user IDs, so learner emails are the only channel for a bug that happens only in one browser. Adding an error collector would change the privacy page and needs the owner's decision first.

## Reading progress and retention without tracking people

Web Analytics counts page views per address, and lesson and day numbers are in the address. That gives an aggregate funnel with nothing tied to a person:
- **Reach:** views of `/lesson/1`, `/lesson/10`, `/lesson/30`, `/lesson/60` over the same week. The drop between them shows where learners stop.
- **Stuck lesson:** a lesson with many more views than the next one.
- **Return visits:** Web Analytics has no user identity, so true day-7 or day-30 retention cannot be measured. Use the funnel above together with email replies.
- **Speed for real learners:** Core Web Vitals by page and country. Slow-mobile work is worth doing where LCP is poor on pages learners actually use.

## Weekly review (30 minutes)

1. Open issues: is anything S1 or S2 still open?
2. Feedback inbox: every email gets a reply. Each real problem becomes one GitHub issue (use the Bug report template; no names or personal details, the repository is public).
3. Web Analytics: visits, top referrers (where learners come from), the lesson funnel, Core Web Vitals.
4. Worker metrics: any 5xx spike.
5. Re-rank `backlog.md` if learners reported content problems.

## Severity and response

| Severity | Meaning | Response |
|---|---|---|
| **S1** | Site down, progress lost, a safety or privacy problem, paid speech exposed | Same day. Roll back first (`production-launch.md#rollback`), fix second. |
| **S2** | A lesson, story or activity cannot be finished on a common device; wrong Urdu content | Fix within a week |
| **S3** | Cosmetic, wording, rare device | Next batch of changes |

## From report to fix

1. Reproduce it: same page, language and learner type; the device if possible, otherwise Chrome's device emulation.
2. Write a failing test where practical (`src/test/`). Then fix on a branch and open a PR. CI runs the tests and build and gives a preview address.
3. Merge. The deploy runs on its own; read its "Check production" lines. The live check confirms the site within the hour.
4. Reply to the learner and close the issue.
