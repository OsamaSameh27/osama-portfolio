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

Contact opens the visitor's email app. The service demos are illustrative. CMS, authentication, persistent analytics and server-side messaging are outside this frontend build.
