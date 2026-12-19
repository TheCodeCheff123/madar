# مدار / Madar

Arabic-first website for a fictional watch house. Arabic lives at `/`, English at `/en`.

```bash
npm install
npm run dev -- -p 3013
```

- All text, watches and specifications: `lib/content.ts`
- Home page scenes and their wipe: `components/Scenes.tsx`; page-change curtain: `components/Transition.tsx`
- The watches are modelled in code in `studio/watch.js`. The same model drives the live 3D viewer and the rendered images.
- Change a camera or light in `studio/shots.js`, then `npm run art -- scene-name` (add `--film` for an eight-second loop, `--preview` for a quick draft). `studio/all.sh` renders everything; keep the computer awake while it runs. Rendering needs Google Chrome.

Before launch: set `CONTACT_EMAIL`, replace the placeholder specifications, edition sizes and cities, and check that the name is free to use.
