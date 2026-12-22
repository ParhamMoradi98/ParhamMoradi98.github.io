# Parham Moradi — Portfolio

A refresh of the [original GitHub Pages portfolio](https://github.com/ParhamMoradi98/ParhamMoradi98.github.io), based on source revision `a2169c1`. The site includes selected projects, work experience, education, a PDF résumé, and the original thesis figures and chatbot demos.

## Run locally

Use Node.js 22.12+ (or Node.js 20.19+).

```sh
npm ci
npm run dev
```

`npm test` builds the site and checks internal links, fragments, and media across every published page. To serve the built site locally, run `npm run preview` after `npm run build`.

## Structure and hosting

- `index.html` holds the homepage; `thesis/`, `chatbot/`, `IBM/`, and `networking/` retain the original page URLs.
- `src/` contains the shared and case-study styles; `public/` contains the original portfolio media and PDF.
- Publish **`dist/`**, the output of `npm run build`, to a static host. The build uses relative paths and does not require Flask, Heroku, API keys, or a database.
- The homepage’s quick answers are maintained in the HTML and work without JavaScript or a third-party API. The separate YouTube assistant project still includes its original demos and a source link.

## GitHub Pages

For branch-based publishing, push the **contents** of `dist/` to the branch and folder selected under the repository’s **Settings → Pages**, so `index.html` is at the root of the published site. Keep `dist/.nojekyll` alongside it: GitHub Pages should serve the already-built files as-is. The source checkout alone is not the deployable output.
