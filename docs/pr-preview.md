# PR previews

Every pull request from a branch in this repository gets its own working copy of the app, so it can be tried hands-on before merging. The workflow is `.github/workflows/preview.yml`.

## What it does

| Event | Result |
|---|---|
| PR opened, reopened or pushed to | Runs the tests and the build. Then deploys a separate Worker called `alif-preview-pr-<number>` at `https://alif-preview-pr-<number>.ataulnadeem.workers.dev`. |
| PR closed or merged | Deletes that Worker (`wrangler delete --force`). |
| PR from a fork | Nothing runs, so a fork never receives the Cloudflare token. |

## Isolation

- **Separate Worker.** It uses a different Worker name from production (`baseer-ind-alif-urdu-learning`). The built `wrangler.json` has no routes or custom domains, so a preview cannot take over production traffic. It only gets its own `workers.dev` address.
- **No production secrets.** The Google TTS and STT keys are uploaded only by the production deploy job. The preview Worker has no secrets. Narration and speech checking fall back to the browser's built-in voice, and the preview makes no paid Google calls.
- **Same token, narrower use.** The workflow uses the existing `CLOUDFLARE_API_TOKEN` secret only to deploy and delete preview Workers. It never prints the token, and no repository settings were changed.
- **Saved progress is separate.** Progress is stored in the browser per address, so trying the preview does not touch progress on the live site.

## Shared usage and cost

The preview runs on the same Cloudflare account as production, so it shares that account's limits. On the **Workers Free** plan, Cloudflare's published limits are:

- **100,000 Worker requests per day, across the whole account.** Preview traffic counts against the same daily total as production. Above that, the Free plan returns errors until the next day; it does not charge. A preview used for normal review adds a few hundred requests.
- 10 ms of CPU per request.
- Up to 100 Workers per account. Each open PR uses one, and closing the PR frees it.
- Static asset requests (JavaScript, CSS, images, fonts) are free and do not count toward the request limit.

If the account is on a paid Workers plan, preview requests count toward that plan's included usage. Check the plan in the Cloudflare dashboard before relying on these numbers.

Each preview costs about 30–60 seconds of GitHub Actions time for each push, inside the free minutes for this repository.

## Checking cleanup

After a PR closes, the "PR preview" run for the `closed` event should show the `cleanup` job succeeding. Its log should contain `Successfully deleted alif-preview-pr-<number>`. If a delete ever fails, remove the Worker in the Cloudflare dashboard under Workers & Pages.
