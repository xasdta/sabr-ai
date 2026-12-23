# Sabr Systems website

Marketing site for **Sabr Systems LLC** (also known as Sabr AI): clean data, private AI and AI agents for business.

Live site: https://sabrsystems.com (also https://sabr-ai.vercel.app). Pushing `main` deploys to production.

## What we sell

Three completely separate services. None depends on another; clients can buy one, two or all three.

| Service | In plain words | First project | After that |
|---|---|---|---|
| **Data ready for AI** | We clean up messy data and bring it together | 14-day data audit (fixed fee, taken off the full project) | Full data cleanup, up to 12 databases, fixed price |
| **Private AI** | Use AI without giving away private information | 30-day private AI pilot (fixed fee, partly taken off a plan) | Monthly plan: Starter, Professional or Dedicated |
| **AI agents** | Hand off the routine work | First AI agent, fixed price | Ongoing care, monthly or yearly |

All three together: one team, one fixed price, 6 to 10 weeks. Prices are deliberately not published anywhere on the site.

## Files

Static site, no build step.

| File | Purpose |
|---|---|
| `index.html` | Home: the three services, everyday examples, where to start, how it works, team and promises, contact form |
| `private-ai.html` | Private AI: what you get, public and private AI side by side, the pilot, the plans |
| `faq.html` | Common questions (with FAQ structured data) |
| `assets/css/site.css` | All styles |
| `assets/js/site.js` | Header, phone menu, example button and the contact form (posts to `/api/lead`) |
| `assets/js/worlds.js` | The animated 3D scenes: `islands`, `machine`, `dome`, `team`, `safe`, `sky` |
| `assets/img/world-*.webp` | A still picture of each scene, shown until the 3D is ready and when a browser can't run it |
| `assets/img/og.png` | Social preview image (1200x630) |
| `api/lead.js` | Saves each request to private Vercel Blob storage and emails it via Resend |
| `scripts/leads.js` | Prints stored requests (`npm run leads`) |
| `vercel.json` | Redirects old page addresses to sections of the home page |

The header, footer and organization data are repeated in all three pages; change them in each.

## Design: "Islands"

Toy-like 3D worlds, one colour per service: coral for data, deep teal for private AI, yellow for AI agents. Font: Onest. The scenes use three.js, loaded from cdnjs (with an integrity check) after the page is readable. They run only while visible, stop with the "Pause animations" button in the footer, and hold still when a visitor prefers reduced motion.

## Writing rules

- Write for a business owner, not a developer. Short sentences, everyday words, no jargon.
- Explain any term that isn't obvious the first time, such as "AI agent" and "private AI".
- Never present the services as steps that depend on each other.
- No prices, and no security or uptime claims we can't back up.
- No arrows in buttons.

## Preview locally

```bash
python3 -m http.server 8080   # open http://localhost:8080
```
