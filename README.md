# Noctra

A concept car showroom with live 3D, built by Donvictory. The cars, prices and address are fictional, and the forms don’t send anything.

## Open it

You need [Node.js](https://nodejs.org) 22 or newer.

```
npm install
npm run dev
```

Open the address it prints. To see the finished, faster version, or to open it on a phone on the same Wi-Fi, run `npm run show` instead.

## Where to change things

| What | File |
|---|---|
| Words on every page, footer, your name and link, contact details, credits | `src/config/site.ts` |
| Cars: names, prices, mileage, specifications, descriptions | `src/config/cars.ts` |
| Which cars drive through the home page | `driveThrough` in `src/config/cars.ts` |
| Paint colours on the home page | `src/config/paints.ts` |
| Opening speed, scroll speed, camera positions, 3D viewer | `src/config/story.ts` |
| Brand colours, fonts, glass bar | top of `src/styles/base.css` |
| Moving gradient and liquid logo | top of `src/components/EndingEffects.tsx` |
| Logo | `public/noctra-mark.svg`, `public/favicon.svg` and `src/components/Logo.tsx` |

If you change the title or first line of the home page, change it in `index.html` too. That copy shows while the page loads.

### Scroll speed

These are in `scrolling`, in `src/config/story.ts`:

- `pace`: how quickly one scroll reaches the next scene. Bigger is quicker.
- `maxSpeed`: the top speed of that move.
- `maxStoryRate` and `softness`: the same for touch screens.

## Commands

| Command | What it does |
|---|---|
| `npm run build` | Makes the finished site in `dist` |
| `npm run test:home`, `npm run test:pages` | Checks the site in Chrome |
| `npm run models` | Rebuilds the 3D models from `assets-source` |
| `npm run pictures` | Retakes the car pictures and the About pictures |
| `npm run stills` | Retakes the home page pictures |
| `npm run logo` | Remakes the liquid logo after the logo changes |

The tests, `pictures`, `stills` and `logo` need Chrome and a running `npm run dev`. They look for the site at `http://localhost:5199/`, so start it with `npm run dev -- --port 5199`, or set `SITE` to your address.

After changing a camera position, the garage or a car, run `stills` or `pictures` so the loading pictures still match.

## Before publishing

- Add your link to `builder` in `src/config/site.ts`.
- Keep the credits page. The 3D model licences require it.
- Set the host to show `index.html` for unknown addresses. Cloudflare Pages does this by itself.

## 3D models

"Car Concept" by Eric Chadwick, Darmstadt Graphics Group GmbH, and "Realistic Cars" by vinish.dev, both under CC BY 4.0 and both changed for this site. The full credits and the list of changes are on the credits page.
