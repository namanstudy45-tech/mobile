# KLYVEN Annual Meeting — Mobile Deck

Interactive 3D presentation deck for the **KLYVEN Annual Meeting (30 December 2026)**, designed for a **390×884 mobile portrait** layout with real-time Three.js WebGL intro visuals.

## Hosting on GitHub Pages

1. Push this project to a GitHub repository (with `main` as the default branch).
2. Open your repository on GitHub and go to **Settings → Pages**.
3. Under **Build and deployment → Source**, select **GitHub Actions**.
4. The included workflow (`.github/workflows/deploy.yml`) will automatically build and publish your site to `https://<your-username>.github.io/<repo-name>/`.

## Local Development

```bash
npm install
npm run dev
```

To create a production build locally:

```bash
npm run build
npm run preview
```
