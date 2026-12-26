# уДОБРен — design system

Source of truth: `tokens.css` (в исходниках ChatGPT Sites: `dist/tokens.css`). The Paper page **UI Kit · уДОБРен** documents the foundations, component states, product patterns and illustration palette.

## Color
- `color-ds-ink`: text; `color-ds-white`: surface / inverse text.
- `color-ds-blue`: primary action; `color-ds-blue-hover`: hover; `color-ds-blue-soft`: secondary surface.
- `color-ds-lime`: reward / completed action; `color-ds-lime-soft`: quiet positive surface; `color-ds-peach`: pending; `color-ds-green`: progress.
- `color-ds-page`, `color-ds-line`, `color-ds-disabled`: neutral roles. Error has its own token.
- Use `color-art-*` exclusively for illustrations. The original SVG artwork retains its original fills and strokes.

## Typography
Inter, four content weights (400/500/600/700). Fixed sizes: 14 (caption), 16 (label), 18 (body), 20 (large control), 24 (card), 32 (section), 48 (page), 64 (hero), 104 (metric), 160 (rank only).
Responsive clamp expressions, line-height and exact positioning are retained for the existing prototype.

## Components and states
Primary, secondary, outline, text and accent actions; states: default, hover, focus, active, disabled. Statuses communicate meaning through text as well as color. Keep geometry and application behavior unchanged during the token migration.

## Migration
Existing legacy aliases point to canonical colors. Decorative SVGs and absolute layout coordinates are unchanged. Existing radius and spacing exceptions are retained pending visual review.
