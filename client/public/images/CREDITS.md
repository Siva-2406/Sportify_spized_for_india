# Image Credits & Attribution — DISEK – Spized for India

All images listed below under `client/public/images/sports/` were **generated with AI** (Antigravity `image-generator` / Nano Banana) specifically for this project — **unbranded, no club crests, no watermarks, no recognisable real athletes**.

| File | Sport | Source | Licence / Label |
| --- | --- | --- | --- |
| `sports/archery/hero.jpg` | Archery | AI-generated (Antigravity `image-generator`) | AI-generated project asset |
| `sports/athletics/hero.jpg` | Athletics | AI-generated (Antigravity `image-generator`) | AI-generated project asset |
| `sports/badminton/hero.jpg` | Badminton | AI-generated (Antigravity `image-generator`) | AI-generated project asset |
| `sports/badminton/gallery-1.jpg` | Badminton | AI-generated (Antigravity `image-generator`) | AI-generated project asset |
| `sports/basketball/hero.jpg` | Basketball | AI-generated (Antigravity `image-generator`) | AI-generated project asset |
| `sports/cricket/hero.jpg` | Cricket | AI-generated (Antigravity `image-generator`) | AI-generated project asset |
| `sports/football/hero.jpg` | Football | AI-generated (Antigravity `image-generator`) | AI-generated project asset |
| `sports/football/gallery-1.jpg` | Football | AI-generated (Antigravity `image-generator`) | AI-generated project asset |
| `sports/hockey/hero.jpg` | Hockey | AI-generated (Antigravity `image-generator`) | AI-generated project asset |
| `sports/kabaddi/hero.jpg` | Kabaddi | AI-generated (Antigravity `image-generator`) | AI-generated project asset |
| `sports/kho-kho/hero.jpg` | Kho-Kho | AI-generated (Antigravity `image-generator`) | AI-generated project asset |
| `sports/tennis/hero.jpg` | Tennis | AI-generated (Antigravity `image-generator`) | AI-generated project asset |
| `sports/volleyball/hero.jpg` | Volleyball | AI-generated (Antigravity `image-generator`) | AI-generated project asset |

## Pending Sports (No Image Generated Yet — Quota Limit `429`)
These 4 sports currently render the **branded gradient + icon fallback** in `SportImage.jsx` (no unrelated photos substituted):
- `boxing`
- `chess`
- `handball`
- `swimming`

Once the image generation quota resets (or if the project owner supplies licensed photos under `client/public/images/sports/<slug>/hero.jpg`), add them here and update `database/migrations/013_sport_images.sql`.

## Optimization Note
Images are currently stored as `.jpg` (~514–796 KB each) because Python `Pillow` / `cwebp` was not available in the local environment to convert them to responsive WebP (`480/768/1200/1600`). Converting to WebP is recommended before final production performance tuning.
