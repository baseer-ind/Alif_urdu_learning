# Narration cost study and speech-endpoint abuse plan

**Status: study and plan only.** No external settings were changed. Nothing in this document is deployed.
Prices were checked in December 2026. Figures marked *estimate* must be measured before anyone relies on them.

## 1. Pre-generated static narration vs today's cache

### What the library is

The narration allowlist was measured from the code:
- 990 texts, 10,806 characters in total; the longest is 170.
- 818 texts come from lessons.
- 17 stories hold 140 sentences and 6,680 characters.

At Chirp 3 HD ($30 per 1M characters, first 1M per month free), one voice for the whole library costs **about $0.32**. That is inside the free tier.

### Options

| | A. Today: Google on demand plus Supabase cache | B. Static files in the Worker's assets | C. On demand with no cache |
|---|---|---|---|
| Synthesis cost | Once per text and voice, **only if** the Worker has `SUPABASE_SERVICE_ROLE_KEY` (not verified; the deploy job does not sync it) | Once per voice, at build time (about $0.32, or $0 in the free tier) | Every play (about $0.005 per request) |
| Serving cost | Supabase egress (Free plan has 5 GB a month) plus a Worker request per play | **$0.** Cloudflare says static asset requests are free and unlimited. The generated `wrangler.json` serves `.output/public` through the `ASSETS` binding without `run_worker_first`, so plays never invoke the Worker. | A Worker request plus a Google call per play |
| Storage | Supabase Free, 1 GB | *Estimate:* 5–15 MB per voice (about 19 minutes of speech at 32–64 kbps). Limits are 20,000 files per version on Free and 25 MiB per file; 990 files fits. | None |
| Offline | Only clips already played | Service-worker runtime cache per lesson, plus an optional "download this part" pack | None |
| Voice quality | Chirp 3 HD | Identical, from the same voice. Better in practice: every clip can be **listened to and corrected before release**. | Same |
| Abuse surface | A public endpoint that can trigger paid synthesis | **None** for curriculum text: the TTS endpoint can be retired | Highest |
| Failure modes | Supabase paused on the free plan; signed links expire; the key may be missing | A missing file falls back to the endpoint or to browser speech | Google outage or quota |
| Work | Exists | A one-off generation script; a manifest that maps text to a file hash; the client checks the manifest first; one PWA cache rule | — |

### Licensing to confirm before shipping B

- **Text.** The book text is used with permission from Nazarat Nashr-o-Isha'at Qadian. Confirm that the permission covers distributing the text as **audio files**, and separately whether it covers commercial use. Neither is assumed.
- **Audio.** Read Google Cloud's Service Specific Terms for Text-to-Speech on storing and redistributing synthesized audio, and record what they say. My understanding is that they do not prevent it. That is not verified here, and it is not legal advice.

### Recommendation

**B, static files served from the Worker's own assets**, keeping the current endpoint as a fallback for one release and then retiring it for curriculum text.
- It removes the runtime TTS cost and the abuse surface together.
- It uses only infrastructure that already exists: Workers static assets.

Trade-offs:
- The repository grows by the size of the audio, and binary files stay in git history permanently. Lovable sync is affected the same way.
- To avoid the git growth, upload the files as a release artifact at deploy time instead of committing them. This needs a deploy-workflow change, which needs approval.

## 2. Minimal abuse protection for the two public endpoints (workers.dev)

**Current state.**
- `POST /api/public/urdu-tts` only speaks allowlisted text. Abuse means repeat plays of valid text. These are cheap with the cache, but cost about $0.005 each if the cache is inactive.
- `POST /api/public/urdu-stt` accepts any audio up to its size cap, so it is the expensive one. Each request is a paid Google STT call (planning figure about $0.0065 per check).
- The client already falls back to the browser recognizer, or to "record and compare", on 429, 5xx or a network failure. So any limit below degrades the feature gracefully instead of breaking learning.
- WAF rate-limit rules are zone-level, so they cannot apply to a `workers.dev` hostname.

Do these in order. Steps 1 and 2 need dashboard access by the owner. Steps 3–5 are code changes that ship through a normal PR and an approved deploy.

1. **Hard cap at Google, with no code.** In Google Cloud Console, open APIs & Services, then Quotas.
   - Lower *Speech-to-Text requests per minute* and *per day* to a ceiling you accept. For example, 2,000 a day bounds STT at about $13 a day.
   - Do the same for Text-to-Speech characters per minute.
   - When the quota is hit, Google returns 429, and the client already handles that.
   - This is the only control here that actually **stops spending**.
2. **Key restriction and budget alerts.**
   - Restrict the API key to the Text-to-Speech and Speech-to-Text APIs only. IP restriction is not practical, because Worker egress IPs vary.
   - Add a billing budget with alerts at 50%, 90% and 100%. Alerts notify; they do not stop charges.
3. **Per-IP limit in the Worker.** Use the Workers Rate Limiting binding: add `ratelimits` to the generated Wrangler config through nitro's Cloudflare options, for example `{ name: 'STT_LIMIT', namespace_id: '1001', simple: { limit: 6, period: 60 } }`. Then call `env.STT_LIMIT.limit({ key: ip })` before calling Google, and return 429 when refused.
   - Limits are approximate and per location.
   - The period can only be 10 or 60 seconds.
   - Cloudflare's docs pages I checked did not state which plans include the binding, so confirm in the dashboard first.
4. **Smaller STT payloads.** Lower the server cap from about 1 MB to what a 15-second, 16 kHz mono clip needs (about 0.5 MB base64), and reject anything longer.
5. **Origin check.** Reject requests whose `Origin` is not the app's own origin. Scripts can spoof it, so it is only a filter against casual hot-linking, never a security control.
6. **Later, needs approval.**
   - A daily per-IP or global counter would need storage: Workers KV or a Durable Object. That is new infrastructure, and not proposed now.
   - Once option B ships, retire the TTS endpoint for curriculum text, or limit it to the same allowlist with the rate-limit binding.

## Sources

- Cloudflare Workers static assets billing and limits: https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/
- Cloudflare Workers limits: https://developers.cloudflare.com/workers/platform/limits/
- Workers Rate Limiting binding: https://developers.cloudflare.com/workers/runtime-apis/bindings/rate-limit/
