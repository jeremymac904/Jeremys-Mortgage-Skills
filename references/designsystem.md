# Shared design language

The observed production styles at source commit `ae9faa4` are the reference: `index.css`, `experience.css`, and `content-hubs.css`. The older noir theme and design brief describe an earlier design. For example, production uses 56 px desktop gutters rather than the brief's 64 px. Do not promote unused tokens merely because a theme file contains them.

## Source values and adaptation

| Element | Observed source standard | How to adapt it |
| --- | --- | --- |
| Palette | Ivory `#f5f3ed`, paper `#eeece5`, ink `#182420`, muted `#59615b`, copper `#9a512d`, light copper `#dfaa82`, rule `#cdcfc6` | Brand ink and accent may change after contrast checks. Preserve the rhythm of warm light and dark surfaces |
| Fonts | Self-hosted WOFF2: DM Sans variable for body and controls; Cormorant Garamond 400 regular/italic for headings; `font-display: swap` | Use real text for accessible names. Confirm font licensing and loading for the new package; do not assume a copied asset is transferable |
| Body and copy | Body 15 px / 1.65; experience copy approximately 14–19 px | Keep inputs at least 16 px on mobile. Legal copy must remain readable; do not mechanically preserve tiny 9 px source text |
| Headings | Weight 400, line-height 1.02, letter-spacing `-.035em`; italic emphasis. Hero `clamp(66px, 6.1vw, 100px)` / `.97`; mobile approximately 58–80 px / 1 | Adjust to the real headline and long names. Preserve hierarchy, line breaks, and surrounding space |
| Shell and header | Container `calc(100% - 112px)`, maximum 1424 px; sticky 94 px header | Start with 56 px desktop and 24 px mobile gutters. Collapse navigation when actual content needs it |
| Section spacing and grids | Journey 96 px top / 85 px bottom; payment section 90 px; mobile sections approximately 58–60 px. Journey grid `1.45fr 1fr` with 60 px gap; calculator equal columns with 100 px gap | Retain editorial space while changing section order and composition for the audience |
| Buttons and links | Rectangular buttons, minimum 54 px height, 15 px × 25 px padding, 12 px / 1.4 text, approximately 22 px icon gap; 220 ms interaction transitions | Solid ink/copper primary actions, fine-outline secondary actions, and quiet underlined links. Preserve at least 44 px practical targets |
| Rules and corners | Fine 1 px rules, mostly square cards, selected 120 px upper-left image curve, 2 px input radius | Use a deliberate architectural curve sparingly rather than rounding every card |
| Depth and backgrounds | Ivory/forest section alternation, dark gradient hero layers, restrained glass navigation/actions, fine borders | Make contrast reliable regardless of the image or animation frame |
| Imagery | Intentional `object-fit: cover` and breakpoint-specific focal points; wide architecture and editorial portrait rectangles | Use approved site-specific assets. Never ship another officer's portrait, testimonial likeness, or asserted local property |
| Icons | Lucide outline icons; links generally 16–18 px | Keep stroke and size consistent. Hide decorative icons; label action-only icons; do not encode status by icon/color alone |
| Motion | Approximately 220 ms controls, 650 ms scene/copy, 1.1–1.3 s opening words, 1.4 s pointer drift, optional 22 s image breathing | Provide pause for continuous motion, respect reduced motion, and keep content usable without JavaScript or WebGL |
| Focus | 2 px copper outline with 5 px offset; light copper in dark panels | Test configured colors and actual component states. Never remove native focus without an equivalent indicator |
| Breakpoints | Base 1190/1020/760/380 px; experience 1100/760 px; large layouts 1600/1700 px | Respond to content pressure. Inspect at least 390 and 1536 px, plus 320 px and zoom constraints |

The shared family comes from typography, materials, whitespace, hierarchy, fine rules, useful calls to action, and light/dark pacing. Site identity owns the headline, biography, media, local content, audience order, and tone. A team can lead with collective support and its roster; an individual can use an original architectural composition. Neither requires Jeremy's hero phrase or photo.

The packaged starter demonstrates an editorial split composition and a team variant with abstract architecture. It is not a full replica of the production cinematic scene. Adopt optional Three.js only with keyboard-accessible controls, near-viewport lazy loading, a useful fallback, and measured performance. Include real video only when video, poster, rights, and captions are approved. Missing media is omitted rather than filled from the reference. Detailed control behavior belongs in [components.md](components.md).

Local identity belongs in restrained supporting hero context and useful discovery surfaces. New route archetypes must use the correct theme/layout classification; inspect heading contrast during actual rendering. Article cards use contextual editorial photography, consistent ratios and responsive intrinsic dimensions; no brand filler. See [market/editorial controls](market-editorial.md).
