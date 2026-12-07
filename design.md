# Namora design system

Locked for `apps/web` (Hallmark redesign + Unslop). Mobile may follow the same palette later.

## Direction

- **Product.** Software-only tap-to-pay and pay-by-link for Australian small shops; money settles to the merchant’s bank through a licensed partner; we never hold funds.
- **Character.** Exact, shop-floor calm, a little warm — a reliable till, not a crypto dashboard.
- **World.** Café counters and market stalls in Australian daylight; warm stone paper, felt-desk stationery craft; one eucalyptus accent (not purple, not terracotta).
- **Moments.** (1) Marketing hero: phone-as-terminal as the one rich visual. (2) Pay page: large tabular amount + merchant name on quiet stock.
- **Signature.** **Namora** wordmark at hero scale on marketing; money amounts set huge in tabular mono.

## Tokens

Declared in `apps/web/src/styles/tokens.css` and mirrored in `packages/config` for shared consumers. All colours and fonts go through CSS variables — no literals outside the token block.

| Role            | Light                  | Dark              |
| --------------- | ---------------------- | ----------------- |
| Paper / page    | warm stone             | deep ink board    |
| Raised / cotton | near-white stock       | raised board      |
| Ink             | warm black             | cream ink         |
| Accent          | eucalyptus `#0F6B5C`   | bright eucalyptus |
| Figures         | JetBrains Mono tabular | same              |

**Type:** Instrument Sans (UI) · Newsreader (display heads only) · JetBrains Mono (money / meta).

**Spacing:** 4px grid. **Radii:** input 6, control 8, card 12. **Motion:** opacity/transform only; `prefers-reduced-motion` respected.

## Chrome

- Marketing: edge wordmark + quiet text links + one primary action.
- Dashboard / admin: dense quiet nav, graphite/warm-stone surfaces, accent only on primary actions and key figures.
- Never invent metrics, testimonials, logo walls, or competitor marks. Partner footer only where legally required.

## Genre / theme note

Hallmark deal offered Coral / Hedgerow / Newsprint. **Coral’s stationery craft** was taken for material; accent shifted to eucalyptus and broadsheet/Newsprint rejected (Floor + product rules). Stamp: custom Coral-derived.
