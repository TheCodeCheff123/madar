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
## About the Project

Madar is an Arabic-first website designed for a fictional luxury watch house. The project emphasizes bilingual support, with Arabic content available at the root (`/`) and English content accessible at `/en`. The website showcases a seamless and immersive experience for exploring high-end watches, complete with 3D models and detailed specifications.

## Technical Details

### Installation and Development
To set up the project locally, use the following commands:
```bash
npm install
npm run dev -- -p 3013
```

### Key Files and Features
- **Content Management**: All text, watch details, and specifications are managed in `lib/content.ts`.
- **Home Page Animations**: Scenes and transitions are handled in `components/Scenes.tsx` and `components/Transition.tsx`.
- **3D Watch Models**: The watches are coded in `studio/watch.js`, powering both the live 3D viewer and rendered images.
- **Rendering Tools**: Camera and lighting configurations are in `studio/shots.js`. Use the following commands for rendering:
    - `npm run art -- scene-name` (add `--film` for an eight-second loop or `--preview` for a quick draft).
    - `studio/all.sh` renders all scenes. Ensure your computer remains awake during this process. Rendering requires Google Chrome.

### Pre-Launch Checklist
- Set the `CONTACT_EMAIL` environment variable.
- Replace placeholder specifications, edition sizes, and city names.
- Verify that the project name is available for use.