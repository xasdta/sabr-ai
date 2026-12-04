# Sabr AI — Data Ready for AI, Models Run Privately, Agents Put to Work

**AI Data Readiness, a Private AI Platform & AI Agents**, by Sabr Systems LLC.

Live site: https://sabrsystems.com (also https://sabr-ai.vercel.app)

## What we sell

Five stages. Clients start at the one they need.

1. **Map & Define:** clean up and map cryptic database fields, status codes, and table relationships into a plain-English dictionary, and lock in official KPI formulas so LLMs understand the data.
2. **Connect:** a unified, read-only query layer that joins MySQL, PostgreSQL, SQL Server, Oracle, and cloud databases in one live catalog.
3. **Transfer:** stream mapped data into a high-speed columnar analytical store, structured in the right format for LLM queries, so AI queries don't run against production databases.
4. **Run:** a managed Private AI Platform. OpenAI-compatible endpoints on isolated GPU capacity we rent from specialist providers (or in the client's cloud), with data boundaries, cost controls, tracing and audit logs.
5. **Automate:** AI agents that act on new data within seconds, covering reporting, self-serve data access, and business workflow automation, with tracing, spend limits and approval gates.

Option A (disjointed or undefined tables) starts at Stage 1. Option B (data that's already clean) starts at Stage 3. Option C (already using AI, needs privacy and cost control) starts at Stage 4.

## Pricing

| Step | Package | Terms |
|---|---|---|
| 1 | 14-Day Data Readiness & AI Architecture Audit | Fixed fee, credited in full toward the build |
| 1 | 30-Day Private AI Pilot | Fixed fee, compute included, partly credited toward a plan |
| 2 | Turnkey Data-to-AI Architecture, Analytical Store, Private Runtime & Agents | Fixed price, 6–10 weeks |
| 3 | Private AI Starter / Professional / Dedicated | Monthly platform fee, compute itemized |
| 3 | Managed AI Data Engine & Agent Operations | Monthly or annual; full-stack bundle available |

Add-ons: fine-tuning & evaluation, agent runtime, private networking & SSO, in-your-cloud deployment.

Prices are deliberately not published on the site; every engagement is quoted in writing after a call.

## Site structure

Static site; no build step.

| File | Purpose |
|---|---|
| `index.html` | Home: hero with animated workflow card, the three services, how it works, demo, engagements (no prices), team, consultation form |
| `private-ai.html` | Private AI Platform: who it's for, features, public-vs-private comparison, the pilot, plans, add-ons, example deployments |
| `faq.html` | Frequently asked questions (with FAQ structured data) |
| `assets/css/site.css` | Styles (plain CSS, design tokens on `:root`; `.day` for the light gradient bands that carry the background animation) |
| `assets/js/site.js` | Home page: hero workflow card cycle, workflow animations that play on scroll, demo tabs, and the consultation form (posts to `/api/lead`) |
| `assets/js/flow.js` | Constellation-network background for the navy bands (any element with `data-flow`), plus the phone menu |
| `api/lead.js` | Saves each request to private Vercel Blob storage and emails intake@sabrsystems.com via Resend |
| `assets/img/og.png` | Social preview image (1200×630) |
| `vercel.json` | Redirects the old multi-page URLs to sections of the homepage |

The header and footer are repeated in all three pages; change them in each. Pages use an inline SVG icon sprite at the top of `<body>`.

Design ("Daylight", chosen by the owner): Figtree throughout; light bands with soft blue and teal light, one blue accent (#3B5BFD), pill buttons, rounded cards, light footer. Copy is plain English for business readers: no field codes or developer jargon in the main pages. The background animation (`flow.js`) is a slow constellation network with pulses travelling along its links; it pauses off screen and renders a still frame when the visitor prefers reduced motion. Buttons have no arrows. No prices are published anywhere on the site.

Preview locally:

```bash
python3 -m http.server 8080   # open http://localhost:8080
```
