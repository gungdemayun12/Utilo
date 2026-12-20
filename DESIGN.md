# Utilo Design Direction

Reading this as: an editorial workbench for everyday documents. Warm paper stock, ink typography, one pine-green accent, and the quiet precision of a print margin.

## Liveliness dials

- ENERGY: 6/10. Confident display type and one deep contrast panel; everything else stays calm.
- RHYTHM: 7/10. Asymmetric hero, a numbered quick-start strip, a filter bar with a sticky catalog index, then category layouts that alternate between grids, index rows, and lead cards. Two text-led editorial sections close the page.
- MOTION: 2/10. Only state feedback (150-200ms) and the settings sheet slide. Reduced motion is respected.

## Identity

- **Motif:** "Meja kerja editorial" — a printed document sheet with margin marks and a sample result stack. It explains what Utilo is (document tools) without illustration or stock art.
- **Logo:** a serif `U` monogram (Instrument Serif outline) reversed out of a deep-pine tile. It is the favicon and app icon, and sits beside the `utilo.` wordmark in the header and footer. The footer uses the paper-tile reverse so the mark holds on the deep band. The wordmark period stays pine.
- **Voice:** plain Indonesian and English, practical, no marketing adjectives or privacy promises.
- **Icons:** one Lucide-style stroke set for consistent weight at 16-20px, chosen per tool action (file, scissors, rotate, crop, hash, ruler). They label the tool, not decorate the page.
- **Arrows:** only on forward navigation (quick-start cells, catalog rows, lead cards, primary "Mulai" actions). Secondary and destructive actions carry no arrow.
- **Header blur:** a single translucent sticky surface, used so content passing underneath stays readable. No other glass surfaces.
- **One focal point per screen:** the featured tool panel on the home page; the tool workbench on tool pages.

## Palette

2-3 core colors plus one accent.

| Role | Light | Dark | Use |
| --- | --- | --- | --- |
| Paper | `paper-50` `#f7f5ef` | `#131210` | Page ground |
| Surface | `surface` `#fffdf8` | `#1b1a17` | Cards, inputs, workbench panels |
| Ink | `paper-900` `#1c1b18` | `#f3efe7` | Primary text, deep rules |
| Accent | `accent-500/600` pine `#0f6b4a` | `#3eb586` | Links, focus, active filter, primary action |
| Spot | `spot` deep pine `#0f3d2e` / ink | `#0c2a20` | Single focal panel per page: featured tool, footer band |

- `spot` text tokens (`spot-ink`, `spot-muted`) are fixed light values on the deep panel in both themes so contrast stays stable.
- Secondary neutrals: `paper-200/300` borders, `paper-600` secondary text. No third hue; success/warning/danger only for real feedback.

## Typography

- **Instrument Serif** for display headings (`h1`, section titles). Reason: gives a printed-document, editorial character that separates Utilo from generic utility sites.
- **Instrument Sans** for UI and body. Reason: high legibility at small sizes and in forms.
- **IBM Plex Mono** for numbers, counts, section indices, and metadata. Reason: tabular precision for file sizes, dimensions, and step numbers.
- Display uses fluid `clamp()` sizes. Body max 68ch; legal prose max 72ch.

## Layout and card rules

- Container max width 1120px, 20px side padding on mobile, 32px from tablet up.
- Mobile is a designed state: tool cards are compact horizontal rows (icon left, name and description stacked, arrow right). From 640px they become vertical cards in a 2-column grid, then 3 columns at 1024px. Every grid row aligns to equal heights.
- Home catalog uses three layouts so 68 tools do not read as one wall of identical cards:
  - `grid` for the larger categories: 1 / 2 / 3 columns with equal-height cards.
  - `rows` for conversion and utility lists: a two-column index of hairline rows, icon left, two-line description, arrow right.
  - `lead` for the three career documents: tall cards with display-serif titles and a "Mulai dari sini" footer.
- The quick-start strip is a bordered 2×2 grid on mobile and 4 columns from 1024px, each cell numbered 01-04 with one factual note.
- The catalog index rail appears from 1024px beside the groups, listing lettered categories and counts. It is a jump list, not decoration.
- Tool cards use one border layer, flat by default (no shadow), a hairline divider between header and footer metadata, and hover shifts only border and a soft `accent-50` wash. Whole card is the link.
- Radius is hierarchical: `8px` controls, `14px` cards, `20px` panels, `24px` top corners on the mobile sheet. Never everything-pill.
- Shadows are elevation only: document stack on the hero, sticky settings sheet, dialogs, and the fixed action bar. Catalog cards sit flat.
- Tool pages open with an icon tile, category kicker, display-serif H1, and only the first intro paragraph. The workbench follows immediately; remaining paragraphs move below it so the working surface is not pushed down.

## Components

- **Header:** compact sticky bar on paper with a hairline bottom rule and a light backdrop blur; active nav item gets an ink underline; primary CTA "Kompres PDF". Mobile shows compact language and theme buttons plus the compact CTA.
- **Footer:** deep spot band with paper-tone type, wordmark, factual tagline, two real link groups (popular tools, information), and theme/language controls. Every link keeps a 44px target. No policy claims beyond the Terms link.
- **Filter bar:** search field with `/` shortcut, category chips that double as quick jumps into the catalog. All chips filter real results.
- **Settings sheet (mobile):** bottom sheet up to 58vh with dim backdrop, grab handle, visible title, 44px close target, and live preview aligned above it. Desktop keeps the sticky sidebar with a titled header.
- **Buttons:** primary solid pine, secondary bordered surface, ghost pine text. Min height 44px for touch, disabled reduces opacity and blocks pointer.
- **Inputs and fields:** surface fill, strong border (`paper-500` for 3:1 non-text contrast), accent focus ring, label above, hint and error below.
- **Notes and limits:** quiet paper-100 card with a relevant icon (Info or the tool's own icon). Never a shield icon for non-security content. No privacy claims anywhere.

## Motion

- Transition colors and transforms with `--ease-utilo` at 150-200ms.
- Settings sheet slides up with visibility transition; result sections reveal with a short fade/translate once.
- No decorative loops, parallax, or scroll-jacking. `prefers-reduced-motion: reduce` removes non-essential animation globally.

## Accessibility baseline

- Text pairs verified at WCAG AA: 4.5:1 normal text, 3:1 large text and component boundaries/focus rings, in both themes.
- Base layer sets `cursor: pointer` on enabled interactive elements and `not-allowed` on disabled controls.
- Visible `:focus-visible` outline (2px accent) on every interactive element.
- Tap targets at least 44x44px with spacing; no horizontal overflow from 320px up.
- Every state (empty, loading, error) has text, not color alone.

## Copy rules

- No em dashes in user-facing copy.
- No privacy, security, or data-locality claims: no "file tidak disimpan", "tidak diunggah", "di perangkatmu", "aman", "private", "no upload", "stays on your device", "not stored".
- No unmeasured quality, speed, or outcome claims: no "berkualitas tinggi", "tanpa batas", "dalam hitungan detik", "instan", "sempurna", "profesional", "dijamin", "paling akurat", "terbaik".
- Describe what the tool does and what it may not do. Prefer "bisa", "mendekati", "sebagian", and explicit limits over guarantees.
- Keep factual capability statements (free, no account, no in-document stamp, limits, formats) and real limitations.
