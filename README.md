# Portfolio of Alexandre Verrechia

Live at **https://113xa.net**, in English and French.

One page with a live 3D device, made with three.js and custom shaders. Scrolling opens it, and each part is a chapter with its own page. No framework and no build step on the server.

![The closed device on the first page](tools/public/share.jpg)

## How it is organised

- `public/` is the finished site, exactly what is served. Vercel serves it without a build step (`vercel.json`).
- `site/` holds the source: plain HTML, CSS and JavaScript modules, no framework.
- `tools/build_public.mjs` makes `public/` from `site/`: it copies in three.js and the fonts, writes the page head, the security headers and the redirects from the old addresses, and `apache/.htaccess` for 113xa.net.
- `tools/serve_public.mjs` serves `public/` locally with the same headers and redirects as the live site.

## Change something

Edit files in `site/`. Texts in English and French are in `site/content.js`. The build gives all scripts and styles one tag made from their content, so browsers fetch the new version after a change.

```sh
mkdir vendor && cd vendor
npm pack three@0.170.0 @fontsource/ibm-plex-sans@5.3.1 @fontsource/ibm-plex-mono@5.3.2
for f in *.tgz; do mkdir -p "x-${f%.tgz}" && tar -xzf "$f" -C "x-${f%.tgz}"; done
cd ..
node tools/build_public.mjs vendor public
node tools/serve_public.mjs 8771 public
```

Pushing to `main` puts it live on Vercel. For 113xa.net, upload the content of `public/` and `apache/.htaccess` to the folder `www`. Upload `apache/api/contact.php` to `www/api`: it sends the messages of the contact form by email, for both addresses.

The site before December 2026 (Next.js) is on the branch `old-site`.

## Rights

The code is here to be read. Texts, photos, music and the CV are not free to reuse.
