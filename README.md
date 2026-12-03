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

| Step | Package | Price |
|---|---|---|
| 1 | 14-Day Data Readiness & AI Architecture Audit | $18,500 (100% credited toward setup) |
| 1 | 30-Day Private AI Pilot | $14,500 (half credited toward a plan signed within 60 days) |
| 2 | Turnkey Data-to-AI Architecture, Analytical Store, Private Runtime & Agents | $75k–$140k, 6–10 weeks |
| 3 | Private AI Starter | $2,500/mo + usage (provider cost plus 30%) |
| 3 | Private AI Professional | $6,500/mo, one dedicated GPU included |
| 3 | Private AI Dedicated | from $12,500/mo |
| 3 | Managed AI Data Engine & Agent Operations | $9,500/mo or $99,000/yr |
| 3 | Full-Stack Managed (Professional + Managed) | $14,500/mo |

Add-ons: fine-tuning & evaluation (from $15,000), agent runtime ($1,500/mo), private networking & SSO ($750/mo), in-your-cloud deployment (from $25,000).

## Site structure

Static site; no build step.

| File | Purpose |
|---|---|
| `index.html` | Home: hero, before/after, five stages, where to start, private AI summary, agents, demo, pricing, team, request form |
| `private-ai.html` | Private AI Platform: who it's for, features, public-vs-private comparison, the pilot, plans, add-ons, worked examples |
| `faq.html` | Frequently asked questions (with FAQ structured data) |
| `assets/css/site.css` | Styles (plain CSS, design tokens on `:root`; `.t-dark` flips them for the evergreen bands) |
| `assets/js/site.js` | Hero data-journey animation, demo scenario tabs, phone menu, and the request form (posts to `/api/lead`) |
| `api/lead.js` | Saves each request to private Vercel Blob storage and emails intake@sabrsystems.com via Resend |
| `assets/img/og.png` | Social preview image (1200×630) |
| `vercel.json` | Redirects the old multi-page URLs to sections of the homepage |

The header and footer are repeated in all three pages; change them in each.

Design: Instrument Serif headlines, Instrument Sans text, JetBrains Mono labels; porcelain, evergreen and brass. Headings are sentence case. Buttons are solid pills with no arrows.

Preview locally:

```bash
python3 -m http.server 8080   # open http://localhost:8080
```
