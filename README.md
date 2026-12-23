# Moses Adera's portfolio

A single-page portfolio with five case studies: PitchEdge AI, StudyBridge, Atlas Radio, NebulaVPN and Office Installer. It builds to static files and is hosted on Cloudflare.

## Run it

Needs Node 20.9 or newer.

```bash
npm install
npm run dev      # http://localhost:3000
npm run check    # lint, types, tests and the production build
```

`npm run build` writes the site to `./out`, which is the folder `wrangler.jsonc` deploys.

## Deploy it

In the Cloudflare dashboard, open Workers & Pages, create a Worker by importing this repository, and use:

| Setting | Value |
| --- | --- |
| Name | `moses-portfolio` |
| Build command | `npm run build` |
| Deploy command | `npx wrangler deploy` |

Every push to `main` then goes live. To deploy by hand instead, run `npm run build && npx wrangler deploy`.

The public address is in `.env.production`. It fills in the canonical link, the sitemap and the picture shown when the link is shared. Change it there if you move to your own domain.

## Change the content

| What | Where |
| --- | --- |
| Projects, links, case studies and the tools table | `src/data/projects.ts` |
| About text and facts | `src/data/profile.ts` |
| Email address and form rules | `src/lib/contact.ts` |
| Page title and description | `src/lib/site.ts` |
| Colours, type and spacing | `src/app/globals.css` |
| Share picture (1200 × 630) | `public/share.png` |

## How the 3D field works

`src/field` holds one three.js point cloud that takes a different shape for each project.

- `forms.ts` works out where the points sit in all five shapes. The first shape is a real grid of scorelines from the PitchEdge model.
- `scene.ts` draws them in one call and blends between shapes on the graphics card.
- `still.ts` draws the same shapes as a flat picture. Visitors get this instead, without downloading three.js, if they prefer reduced motion, have data saver on, or have no graphics chip.
- `Field.tsx` stops the drawing loop when the field is off screen, the tab is hidden or a case study is open. If frames are slow it draws fewer points, then falls back to the still picture.

Add `?field=on` to the address to force the 3D version, for example when taking screenshots.

## Working models in the case studies

Each one is in `src/instruments` and loads when its case study opens.

- **PitchEdge AI:** the Dixon-Coles scoreline grid, with sliders.
- **StudyBridge:** one lecture sentence in seven languages, with its formula left intact. These are fixed examples, not live translations.
- **Atlas Radio:** plays a random station from the open [Radio Browser](https://www.radio-browser.info) directory.
- **NebulaVPN:** makes a WireGuard key pair in the browser. Nothing is sent anywhere.
- **Office Installer:** replays what the script prints when something is wrong with the PC. The lines were recorded from the script and shortened. Nothing on the visitor's device is checked.

## Fonts

Adera Wide is a subset of [Mona Sans](https://github.com/github/mona-sans), renamed as its licence requires. Newsreader is by Production Type. Both use the SIL Open Font License; copies are in `src/fonts`.
