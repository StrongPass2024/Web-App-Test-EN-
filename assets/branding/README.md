# Folio app icon

The built-in ImageGen tool created both source PNGs. The app uses the resized PNGs in `public/`, exported using Expo image utilities with square dimensions and no transparency.

| Source | Exports | Use |
| --- | --- | --- |
| `folio.png` | `public/folio-{16,32,180,192,512}.png` | Browser tabs, Apple home screen, app branding and PWA |
| `folio-maskable.png` | `public/folio-maskable-512.png` | Launchers that crop icons to different shapes |

## Original prompt

```text
Use case: logo-brand. A single original, exceptionally appealing production mobile app icon for Folio, a friendly English learning app. Square full bleed, no typography. On a luminous warm coral vermilion background (#F96749 to #E54B37 gentle gradient), one iconic little OPEN BOOK with a joyful face integrated on its pages. Facing the viewer straight on, tilted playfully 6° counterclockwise. Two chunky rounded creamy white pages curling up at the edges like wings, a subtle paper fold at center, and a thick deep terracotta red cover visible below as a single offset layer. Two large dark espresso oval eyes with tiny white catchlights, one on each page, short rosy peach cheek marks and a small bold happy U-shaped mouth between them. A single golden yellow ribbon bookmark with a V-notch peeks over the upper right page. One small chunky four-point butter yellow sparkle above the upper left of the book. No other objects. Clean highly crafted soft-dimensional vector illustration with crisp contours, solid shapes, delicate soft ambient shadow directly beneath the book. Bold, cheerful, modern, endearing, legible even at 32px. COMPOSITION: optically center the character and sparkle as one compact group, book spans 68% of the canvas width, enough coral breathing space on all four sides to safely crop to a circle. Solid coral background must cover all four corners, no rounded icon tile, no frame, no border, no white margins, no mockup, no letters or text, no lines of writing, no limbs, no extra details, no grain, no watermark.
```

## Maskable variant prompt

The reference image was `folio.png`.

```text
Use case: precise-object-edit. Produce a square maskable PWA app icon variant of this very same Folio mascot. Only zoom out, to add a generous amount of extra coral background around the existing image. Preserve the entire character (book, eyes and smile, bookmark, sparkle, soft shading and angled pose) exactly like the original reference. Scale the whole foreground group uniformly to 76 percent of its current size around the center of the image. The book should span only 60% of the canvas width. Leave at least 20% clear coral margin on every side, including around the star. Extend the existing coral background seamlessly all the way to every edge and corner. No other changes, no new objects, no border, no tile, no lettering, no rounded square, no shadows around the canvas.
```
