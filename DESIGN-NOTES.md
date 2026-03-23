# Design Notes — FirmPulse

## Design System Applied
- Color tokens: ✅ all match spec (primary #0F766E, accent #0EA5E9, success #10B981, error #EF4444, warning #F59E0B, bg #FFFFFF, surface #F8FAFC, border #E2E8F0, text-primary #0F172A, text-secondary #64748B)
- Typography: ✅ DM Sans headings, Inter body, 15px body with 1.6 line-height
- Spacing: ✅ 4px base unit respected throughout
- Border radii: ✅ sm:4px, md:8px, lg:12px, full:9999px
- Animations: ✅ fast:120ms, normal:200ms, slow:350ms, all ease-out

## Changes Made

### Foundation
1. **globals.css** — Added body font-size (15px) and line-height (1.6) per spec. Added animation keyframes (fade-in, slide-up, slide-up-sm). Added stagger animation delay utility classes. Added primary-hover and accent-hover color tokens. Added skeleton-fade transition class.

### UI Components
2. **Button.tsx** — Added active:scale-[0.97] press feedback. Changed transition-colors to transition-all. Updated primary variant with shadow-sm and hover:shadow. Updated secondary variant to bg-white with hover:bg-surface. Added primary-hover color on hover.
3. **Card.tsx** — Added shadow-sm to all cards for subtle depth.
4. **Input.tsx** — Added bg-white, shadow-sm, hover:border state. Softened focus ring to ring-primary/20.
5. **Skeleton.tsx** — Changed skeleton color from bg-border/60 to bg-border/40 for softer appearance.
6. **Modal.tsx** — Added backdrop-blur, animate-slide-up entrance, hover state on close button. Better title weight (font-bold).

### Landing Page
7. **page.tsx** — Made header sticky with backdrop-blur. Increased hero vertical padding (py-24 sm:py-32). Added stagger animations on hero elements (animate-slide-up with delays). Added tracking-tight to headings. Added active:scale-[0.96] on ticker quick-search buttons with hover:border-primary/30. Added hover:shadow-md on persona cards. Added subtitle to "Built for Business Teams" section. Added full-width teal CTA section before footer. Improved feature items with group hover on checkmark icons.

### Report Page
8. **ReportContent.tsx** — Added backdrop-blur to header. Added stagger animations to report sections. Added pb-24 to clear sticky bottom banner. Added shadow on sticky banner. Changed "Sign Up Free" button to primary variant for stronger CTA.
9. **CompanyHeader.tsx** — Added shadow-sm to logo. Changed separator from "|" to "·" for cleaner look. Added border-t separator before financial metrics row. Made price use font-heading font-bold with tabular-nums. Changed metric labels to label/value format (e.g., "Mkt Cap" + bold value).
10. **RiskScoreBadge.tsx** — Reduced border to 1px (was 2px) with softer opacity. Added shadow-sm. Made trend display as pill badge. Added separate circleBg color. Made score leading-none for tighter circle layout.
11. **RatioGaugeCard.tsx** — Added hover:shadow-md transition. Made value use font-heading font-bold tabular-nums. Softened gauge bar background. Added duration-slow to gauge fill animation.
12. **KeyMetricsCards.tsx** — Added hover:shadow-md on metric cards. Made values font-bold font-heading tabular-nums.
13. **SearchInput.tsx** — Improved input focus ring (ring-primary/20). Added animate-slide-up-sm on dropdown. Added shadow-sm to input. Softened placeholder color.
14. **WatchlistRow.tsx** — Added expanded state background highlight. Made remove button red-tinted on hover. Added tabular-nums and font-medium to score delta and stock delta values. Added duration-fast to row transitions.

### Dashboard & Auth Pages
15. **dashboard/page.tsx** — Backdrop-blur sticky header. Tier shown as inline pill badge. Added animate-slide-up on heading. Skeleton-fade class on watchlist card. Consistent sm:px-6 padding.
16. **login/page.tsx** — Added shadow-md to login card. Added animate-slide-up entrance. Improved error display with border and bg-error/5. Added border-t separator before mode toggle. Brand link hover state.
17. **settings/page.tsx** — Backdrop-blur sticky header. animate-slide-up on content. Uppercase tracking-wide label. Added border separator before upgrade button. Consistent breadcrumb style.
18. **dashboard/import/page.tsx** — Consistent backdrop-blur header. Success state uses circle icon container. animate-slide-up on result. Brand hover state.
19. **report/not-found.tsx** — Icon wrapped in circle container. animate-slide-up entrance. Added leading-relaxed to description.

## Responsive Status
| Page | Desktop | Mobile (390px) |
|------|---------|----------------|
| `/` | ✅ | ✅ (stacks to single column, hero text scales) |
| `/report/[ticker]` | ✅ | ✅ (grid stacks, sticky banner responsive) |
| `/login` | ✅ | ✅ (max-w-sm centered, full-width inputs) |
| `/dashboard` | ✅ | ✅ (table scrolls, columns hidden at breakpoints) |
| `/dashboard/import` | ✅ | ✅ (max-w-lg centered, modal responsive) |
| `/settings` | ✅ | ✅ (max-w-lg centered, cards full-width) |

## Microinteractions Added
- **Page load stagger:** Hero elements enter sequentially with 80ms delays (title, subtitle, search, ticker buttons)
- **Report stagger:** Report sections animate in with 60ms staggered delays
- **Button press:** All buttons scale to 97% on active press (active:scale-[0.97])
- **Card hover:** Interactive cards lift shadow on hover (hover:shadow-md)
- **Dropdown entrance:** Search autocomplete dropdown slides up on appear (animate-slide-up-sm)
- **Modal entrance:** Modal slides up with backdrop blur on open
- **Sticky header:** All page headers use backdrop-blur-sm for glass effect
- **Error states:** Error messages animate in with slide-up-sm
- **Success states:** Import success icon wrapped in colored circle for visual weight
- **Skeleton-to-content:** Watchlist uses skeleton-fade class for smooth content reveal

## Build Status
- After design pass: ✅ PASS
