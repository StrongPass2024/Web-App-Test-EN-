# Folio app icon

The built-in ImageGen tool created both source PNGs. The app uses the resized PNGs in `public/`, exported using Expo image utilities with square dimensions and no transparency.

| Source | Exports | Use |
| --- | --- | --- |
| `folio.png` | `public/folio-{16,32,180,192,512}.png` | Browser tabs, Apple home screen, app branding and PWA |
| `folio-maskable.png` | `public/folio-maskable-512.png` | Launchers that crop icons to different shapes |

## Soft Lavender Modern

The built-in ImageGen tool recolored the two existing 512px icons. Expo image utilities exported the sizes listed above from the resulting PNGs.

The shared prompt was

```text
Edit the attached Folio icon. Preserve the smiling open book, its pose, scale, silhouette, ribbon, single four-point sparkle, gentle shading, shadow, and composition. Recolor only. Use a smooth bright soft-violet background (#8464FF to #6D4AFF), a deep purple book cover, pearl-white pages with lavender folds, dark plum eyes and mouth, pink cheeks and tongue, a pale mint bookmark and pale mint sparkle. Remove all orange, red and warm brown. Crisp clean app icon, square full bleed to every corner. No text, frame, rounded tile or extra details.
```

For `folio.png`, append “Keep the original close framing with the book filling 80% of the width.”

For `folio-maskable.png`, append “Maskable icon. Keep the complete drawing inside the central 60% of the square with at least 20% clear violet margin on all four sides.”
