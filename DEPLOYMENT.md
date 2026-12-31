# Portfolio deployment

The site is configured for a static host at the domain root. Deployment requires Umesh’s confirmation. Keep automatic publishing disabled until then.

## Local verification

Use Node.js 24 and npm in the project root. The project includes package-lock.json. Use `npm ci` for a clean installation.

```sh
npm test
npm run build
npm run preview -- --host 127.0.0.1
```

Open the URL printed by Vite. With Chrome installed, run `node tests/opening.mjs http://127.0.0.1:4173/` and `npm run test:browser -- http://127.0.0.1:4173/` in a second terminal, substituting the actual preview URL. For the development site use `npm run dev` and pass its printed URL instead. The Chrome checks save screenshots to `.check/screenshots/` for visual review. The build must exit successfully and create dist/index.html, dist/assets, dist/resume.pdf, dist/Umesh.jpeg and dist/favicon.svg. Confirm both dist/work/emergency-response/index.html and dist/work/tribal-handicrafts/index.html are present. Serve directories using their index.html files.

With the preview on port 4173, run `node tests/cursor.mjs` to check repeated refreshes, cursor interactions and touch fallback. Run `node tests/visual.mjs` to refresh the desktop and mobile gallery. Both scripts write to `review/`, outside the deployable build.

Before release, test at 320, 390, 768, 1024 and 1440 CSS pixels and at 200% zoom. Check the galaxy intro, Skip Intro, portrait handoff and starfield fallback, button alignment, navigation, contrast, theme restoration on reload, project selection, technology icons and certification disclosures, keyboard focus and reduced motion. Check the console and network panel for errors. Open the six external profiles and check the email destination. Download both resume links and compare the PDF with the original.

## Publish after approval

1. Confirm the portrait and resume, including the contact details, can be public. Confirm the destination and retain the previous deployment if available.
2. Use a static host with Node 24, install command `npm ci`, build command `npm test && npm run build`, and output folder `dist`. Alternatively upload only the verified contents of dist to the web root.
3. Use HTTPS. Cache hashed assets under /assets/ long-term and revalidate the HTML, portrait, resume, and favicon. The current root-relative URLs require a domain root.
4. After the domain is known, add absolute canonical, Open Graph URL and preview image metadata in index.html. Rebuild and verify these URLs before publishing.
5. Smoke-test the public URL and deep links including /#projects, /work/emergency-response/ and /work/tribal-handicrafts/. If a regression appears, restore the previous verified deployment.
