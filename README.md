# AXWORLD.MY — Executive Portfolio & Sovereign Systems Hub

**Khairul Azzumie Anour**  
*Business Systems • IT Project Delivery • Digital Transformation & AI Builder*

Live Portal: [https://axworld.my](https://axworld.my)

---

## Live Ecosystem

| System | Endpoint / Platform | Summary |
| --- | --- | --- |
| **AXWORLD.MY Portal & Career RPG** | [axworld.my](https://axworld.my) / [rpg/index.html](https://axworld.my/rpg/index.html) | Sovereign dark-and-gold digital portfolio, Executive CV (print-to-PDF ready), and 5-stage HTML5 Canvas 2D JRPG with Web Audio synthesis. |
| **M.I.A. AI Engine** | [mia.axworld.my](https://mia.axworld.my) | FastAPI executive AI core running on Render (512MB RAM lazy-loading architecture) behind Cloudflare DNS, integrating Groq LLM, lightweight `httpx` Supabase REST (`chat_memory`, `health_logs`, `smart_home_devices` with RLS), SQLite fallback, and Google Workspace OAuth2. |
| **Makan Apa? — Kita Putar Je!** | [axworld.my/makan-apa](https://axworld.my/makan-apa) & [Google Play Store](https://play.google.com/store/apps/details?id=axworldmy.makanapa) | Ad-free Malaysian Halal food discovery PWA & Android TWA backed by a curated 200+ dataset, Service Worker offline caching, and Google Play Digital Goods billing. |

---

## System Architecture Blueprints

High-resolution blueprints included in this repository and showcased on `index.html` with click-to-zoom preview:

- `arch_mia.jpeg` — **M.I.A. AI Engine** (`mia.axworld.my`)
- `arch_makanapa.jpeg` — **Makan Apa? PWA & Android TWA** (`axworld.my/makan-apa`)
- `arch_axworld.jpeg` — **AXWORLD.MY Sovereign Hub & Career RPG** (`axworld.my`)

---

## Core Tech Stack

- **Cloud, Edge & Hosting:** Cloudflare (DNS, Proxy & Edge SSL), GitHub Pages (`CNAME`), Render
- **Backend & Data:** FastAPI, Python, Supabase (PostgREST & RLS), SQLite
- **AI & Enterprise Integrations:** Groq LLM, Google Gemini, Google Workspace OAuth2 (Drive, Calendar, Gmail)
- **Frontend & Mobile:** HTML5 Canvas 2D, Tailwind CSS, Vanilla JavaScript, PWA Service Workers, Android TWA

---

## Repository Structure

```text
.
├── index.html             # Main portfolio portal, System Architecture Blueprints & Executive CV
├── README.md              # Repository documentation
├── CNAME                  # Custom domain mapping (axworld.my)
├── arch_mia.jpeg          # M.I.A. AI Engine architecture blueprint
├── arch_makanapa.jpeg     # Makan Apa? PWA/TWA architecture blueprint
├── arch_axworld.jpeg      # AXWORLD.MY ecosystem architecture blueprint
├── makan-apa.html         # Makan Apa? web portal entry
├── makan-apa/             # Makan Apa? PWA assets, service worker & verified JSON dataset
└── rpg/                   # The Career RPG (5-stage HTML5 Canvas 2D JRPG)
```
