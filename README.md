# Portfolio of Alexandre Verrechia

"The device that opens": one page with a live 3D device (three.js). Scrolling opens it; each part is a chapter with its own long page.

- `public/` is the finished site, exactly what is served. Vercel serves it without a build step (`vercel.json`).
- `site/` holds the source: plain HTML, CSS and JavaScript modules, no framework.
- `tools/build_public.mjs` makes `public/` from `site/`: it copies in three.js and the fonts, writes the page head, the security headers and the redirects from the old addresses, and `apache/.htaccess` for 113xa.net.
- `tools/serve_public.mjs` serves `public/` locally with the same headers and redirects as the live site.

## Change something

Edit files in `site/`. When a file changes, raise its `?v=` number where it is loaded, so browsers fetch the new one. Texts in English and French are in `site/content.js`.

```sh
mkdir vendor && cd vendor
npm pack three@0.170.0 @fontsource/ibm-plex-sans@5.3.1 @fontsource/ibm-plex-mono@5.3.2
for f in *.tgz; do mkdir -p "x-${f%.tgz}" && tar -xzf "$f" -C "x-${f%.tgz}"; done
cd ..
node tools/build_public.mjs vendor public
node tools/serve_public.mjs 8771 public
```

Pushing to `main` puts it live on Vercel. For 113xa.net, upload the content of `public/` and `apache/.htaccess` to the folder `www`. Upload `apache/api/contact.php` to `www/api`: it sends the messages of the contact form by email, for both addresses.

The site before December 2026 (Next.js with a CMS) is on the branch `old-site`.

The design and its reasons are in `docs/design.md`.
