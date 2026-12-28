# Portfolio of Alexandre Verrechia

[![Check](https://github.com/113xA/Portfolio/actions/workflows/check.yml/badge.svg)](https://github.com/113xA/Portfolio/actions/workflows/check.yml)

**[113xa.net](https://113xa.net)**: a portfolio inside a machine. Scroll, and a 3D device opens. Each of its five parts is a chapter: code, studies, music, a festival, and earlier experience.

![The closed device on the first page](tools/public/share.jpg)

## What is worth a look

| | Where |
|---|---|
| Metal, plastic, woven fibre and dust calculated from noise in the shaders, without photographs | [`site/materials.js`](site/materials.js), [`site/finish.js`](site/finish.js) |
| A second, lighter set of materials for weak phones, and a brake that lowers detail before movement suffers | [`site/lean.js`](site/lean.js), [`site/device.js`](site/device.js) |
| The path of the camera as a pure function of the scroll position | [`site/path.js`](site/path.js) |
| A machine room mixed live with Web Audio | [`site/ambiance.js`](site/ambiance.js) |
| A neural network that learns Pac-Man, replayed after 0, 1, 3 and 15 rounds of training | [`site/pac.js`](site/pac.js) |
| One address, title and text per page, for readers, search engines and assistants, from the same content file | [`tools/build_public.mjs`](tools/build_public.mjs) |

No framework, no tracking, and nothing from another server until a visitor plays a Spotify track.

## Run it

Node 20 or newer.

```sh
npm ci
npm run build    # makes public/ from site/
npm run check    # scripts, titles, links, structured data
npm run smoke    # opens the site in a browser and uses it (once: npx playwright install chromium)
npm start        # http://127.0.0.1:8080
```

## How it is organised

- `site/` is the source: plain HTML, CSS and JavaScript modules. Texts in English and French are in `content.js` and `pages.js`.
- `public/` is the finished site, exactly what is served. It is kept here so that hosting needs no build step.
- `tools/` holds the build, the check, a local server with the same headers and redirects as the live site, and the tests on simulated iPhones and old Android versions.
- `apache/` is for 113xa.net: `.htaccess`, and the script that sends the messages of the contact form.

A push to `main` puts `public/` live on Vercel. For 113xa.net, `public/`, `apache/.htaccess` and `apache/api/contact.php` are uploaded to the folder `www`.

The site before December 2026 (Next.js) is on the branch `old-site`.

## Rights

The code is here to be read. Texts, photos, music and the CV are not free to reuse.
