# Osama Sameh | Portfolio

Angular 21 portfolio with static HTML for the homepage and four case studies. Use Node.js 22.12+ or 24 and npm.

## Local development

```sh
npm ci
npm start
```

Open http://localhost:4200. The browser language sets the initial language. A manual choice is stored locally.

## Production checks

```sh
npm run build
npm test
```

Serve dist/browser as a static directory. The included vercel.json selects that directory. No credentials are needed to build the public pages.

## Editing

- src/data.ts holds bilingual project copy, galleries, experience and services. Separate the English text from its Arabic translation with a pipe.
- src/app.ts defines routes from project slugs, language preference, contact drafts and gallery navigation.
- src/home.html and src/study.html contain the page templates. Update project-specific decision headings when adding a new entry.
- public/images contains local assets. Images for live mobile previews come from the respective project sites when opened.
- tests/pages.mjs checks the compiled HTML and gallery counts.

## Portfolio studio

Run npm start and open http://localhost:4200/admin. Without configuration, edits are browser-only on localhost or 127.0.0.1. Open the site in another tab on the same origin to see saved changes. The public build shows an offline screen at /admin until Firebase is configured. Keep local images small because browser storage is limited.

Copy .env.example to .env.local for local settings. npm start and npm run build generate src/runtime-config.ts using only Firebase web settings and the Cloudinary cloud name. Restart after changing configuration. The admin UID and Cloudinary credentials stay server-side. Do not commit real environment files.

1. In a dedicated Firebase project, register a web app and enable Google in Authentication. Add localhost under Authorized domains for local development only. Sign in once at /admin, then copy your own UID from Authentication → Users. The first login will not grant access. Create a default Firestore database in production mode.
2. Using the console, add a document to admins with the owner UID as its document ID and a label field. Existence grants edit access. Deploy the rules in firestore.rules to that project before enabling the editor. The portfolio/public document is public and should contain only published copy and image URLs.
3. For osama-portfolio-2fa6d, run `npm run setup:firebase` and paste only the web apiKey from the Firebase console. Restart npm start. The project ID, app ID and measurement ID already have defaults. Keep FIREBASE_API_KEY unset for browser-only editing. On Vercel set FIREBASE_API_KEY in environment variables. Firebase keeps studio sign-in for the current tab. The studio checks admin access again after reload. Sign out explicitly or close the tab to end the session. The server reads Analytics with a dedicated read-only service account. Save overwrites the public document. Existing static project content remains the fallback and initial HTML until a browser loads saved settings.
4. Set FIREBASE_ADMIN_UID to the same owner UID on Vercel. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET there, then rebuild. The upload handler uses the owner token and accepts JPEG, PNG and WebP up to 2 MB from the editor. Uploads happen on selection, so discarding a draft does not remove uploaded assets. For local uploads run `npm run setup:cloudinary` in an interactive terminal, enter the cloud name, portfolio key ending in 2646, Firebase owner UID and matching portfolio secret. Never use the admin key here. Restart with `npm start`. Angular proxies /api/upload to a loopback server running the same handler. Uploading from localhost uses real Cloudinary storage and Publish writes to the configured Firestore project.
5. To remove access, remove the admin document and unset the server UID then redeploy.

Contact opens the visitor's email app. The service demos are illustrative. Adding new project routes through the studio and server-side messaging are not included.

## Analytics

On public HTTPS pages, visitors can opt in or out in the footer. No Analytics SDK is started on loopback or on direct studio visits. Page views follow route changes, not in-page anchors. Custom events distinguish opening the résumé, requesting a mail draft, opening a contact form, visiting a live project and opening project code. File download clicks require an actual anchor with a download attribute. When configuring the Google Analytics stream, disable automatic browser history pageviews to prevent double counting.

## Studio traffic reports

The Analytics tab loads the last 30 days when opened. It uses the existing Firebase studio login. The server verifies the Firebase identity, owner UID and current Firestore admin record before making read-only GA4 requests. Only public portfolio routes are counted. Local preview numbers are examples.

1. Enable the [Google Analytics Data API](https://console.cloud.google.com/apis/library/analyticsdata.googleapis.com) in the service account project. Create a dedicated Google Cloud service account without project roles.
2. In Analytics Admin, select property 571472971. Under Property access management, grant the service account email Viewer access to this property only.
3. For local development, keep the service account JSON outside the repository. Set GA4_SERVICE_ACCOUNT_FILE in .env.local to its absolute path and restart npm start. The server reads that file on its first authenticated report request.
4. On Vercel, use a sensitive server environment variable GA4_SERVICE_ACCOUNT_JSON with the complete JSON. Keep GA4_SERVICE_ACCOUNT_FILE unset there. Ensure FIREBASE_API_KEY and FIREBASE_ADMIN_UID match the studio project and owner. GA4_PROPERTY_ID defaults to 571472971 for this portfolio. Redeploy after changing Vercel environment variables.
5. Sign into /admin and open Analytics. Check the property and date range before comparing with GA4. Never include service account credentials in source control, chat, browser config or public files.
