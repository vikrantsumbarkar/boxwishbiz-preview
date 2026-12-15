# Boxwish Product Catalogue admin

This folder contains the Sanity Studio used to edit catalogue categories and hashtags. It connects to project `vct4emfu`, dataset `production`. It does not contain a Sanity API token.

## First setup

Requirements: Node.js 22.21 or newer and npm.

From this folder, run:

```powershell
npm install
npx sanity login
npm run seed
npm run deploy
```

When prompted for a Studio hostname, use `boxwishbiz-catalogue-admin` if available. Sanity will publish the editor at that hostname on `sanity.studio`.

The seed imports the 10 homepage category options and 50 EO December 2026 product/variant records. The import uses `--missing`, so running it again skips records already present.

## Admin access

Sign in to the hosted Studio with the same Sanity account that owns the project. Edit a catalogue product, choose one or more homepage categories, enter hashtags without `#`, and **Publish** the document. The Preview catalogue reads published taxonomy documents from the public dataset.

## Preview website origin

If browser requests are blocked, add `https://vikrantsumbarkar.github.io` in Sanity Manage under **API → CORS origins**. It only needs read access; do not create or expose a write token for the public website.

The Free plan uses public datasets. Only store product information that is intended to be public. Sanity's new-project Growth trial automatically returns to Free if you do not upgrade.
