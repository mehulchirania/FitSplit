# FitSplit design system: "night gym"

Dark, photo-led, one ember accent. Photos carry the colour; the interface stays near-black and quiet so they read.

- Source of truth: `tokens.json` (primitive, then semantic, then component).
- Generated: `tokens.css` (CSS variables) and `tokens.tailwind.js`. Do not edit these by hand; regenerate with the ui-ux-pro-max design-system skill's `generate-tokens.cjs`.
- Wired in: `src/app/layout.tsx` imports `tokens.css`; `src/app/styles/00-base-shell.css` maps it to the short names the app reads. Two places must repeat hex values because they cannot read CSS variables: `themeColor` in the layout and the share-image canvas (`src/components/flow/share-image.ts`).
- Photos: `src/lib/photos.ts`, free Unsplash License only, hotlinked.

## Rules

1. Dark only. Photos are shot or graded dark; there is no light theme.
2. Ember (`--color-primary`) is the only accent. It marks the one main action on a screen, what is picked, and step progress. Never decorative.
3. Text over a photo always sits on a scrim (`--hero-scrim`, `--plan-card-scrim`), never directly on the image.
4. Shape: controls are full pills; cards and tiles use `lg` (16px) or `xl` (24px). Nothing square.
5. Type: display face for screen titles and plan names only; system face for everything else. Large display text uses negative tracking (-0.02em); body stays at 0.
6. Motion: steps slide horizontally on `--easing-spring`; going back slides the other way. Only the title and content move; the top bar and photo stay put. Reduced motion swaps slides for a 160ms fade. Beyond steps, motion only reports a change: the rest ring sweeps and flashes ember once when rest ends, the reached progress segment fills, a swapped exercise glows once. No entrance animation on page load.

## Contrast (measured)

| Pair | Ratio |
|---|---|
| Foreground on background | 18.1:1 |
| Muted text on surface | 7.6:1 |
| Faint text on raised surface | 4.75:1 |
| Ember on background | 8.4:1 |
| Button text on ember | 8.0:1 (6.1:1 pressed) |
| Strong border on background | 3.3:1 |

## Components

### Primary button

| Property | Default | Hover | Pressed | Disabled |
|---|---|---|---|---|
| Background | `--button-bg` | `--button-hover-bg` | `--button-pressed-bg` | `--color-surface-raised` |
| Text | `--button-fg` | same | same | `--color-faint-foreground` |
| Transform | none | none | scale(0.97), instant | none |
| Height | `--button-height` (52px) | | | |

Avoid disabled where possible: "Next" with nothing picked stays enabled and says "Skip chest".

### Ghost button

Transparent, `--button-ghost-border` 1px, `--button-ghost-fg` text. Pressed: `--color-surface` fill.

### Plan card

Full-bleed photo, `--plan-card-scrim`, title in the display face bottom-left, one line of meta below. Pressed: scale(0.98). Focus: 2px `--color-ring` outline, 3px offset.

### Day option

Row with `--day-option-border`. Selected (or suggested next day): `--day-option-border-selected` plus an arrow icon in ember.

### Exercise tile

`--exercise-tile-bg`, 4:3 image on top, name plus equipment below. Selected: 2px `--exercise-tile-selected-ring` and the meta line reads "Picked" in ember. Without a photo: `--color-photo-placeholder` with the muscle photo cropped, never an empty grey box.

### Step progress

Segments, one per muscle, `--step-progress-height`. Done and current: `--step-progress-fill`. Upcoming: `--step-progress-track`.

### Search input

Pill, `--input-bg`, `--input-border`. Focus: border becomes `--input-focus-ring`. 16px text so iOS does not zoom.
