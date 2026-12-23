# verral.net mockup, version 3: the device is real

Status: approved on 2026-12-23. Step 1, the look test: done, look approved by the user on 2026-12-23. Step 2, handling (pulling parts, flying in, small working parts): built and reviewed. Not yet tried on the S26. Step 3, the journey: built in v3/ (path.js holds the way of the camera, site.js the page), reviewed and fixed. Step 4, the five full chapters (chapters.js, one layout and one instrument each, tied to the device): built, reviewed, fixed and online privately, waiting for the user: https://claude.ai/artifact/CLpistwFW3UXhCyqN9h59D. Facts and links from the user added on 2026-12-23; the crop plan now shows the solved plans of the NumOpt project. Still open: Unifestival plans once they exist, and a try on the S26, Safari and Firefox.

## Why
Version 2 scrolls in visible steps and its picture changes when you touch the device. Version 3 replaces the rendered pictures with one live 3D model, so movement is smooth and every touch acts on the same object.
The goal is unchanged: be remembered, and feel like expensive, professional work.

## What the audit found
| Finding | Measured |
|---|---|
| Opening is 80 pictures (40 on phones) | one wheel click every 250 ms gives about 10 new pictures per second |
| Turning is 72 pictures (24 on phones) | 5 degrees per step (15 on phones), bent in between to hide it |
| A part sliding out is 6 pictures | about 12 % of the picture jumps at each step, by day and by night |
| Touching swaps between three picture sets | open device to first slide picture, at night: 13 % of the picture changes and it gets about 9 % brighter |
| Light on the metal needs a second picture set | the page drops that light whenever the matching picture is not ready (read in the code, not measured) |
| Sharpness drops by mistake | the page treats any slow display as a slow graphics card; in the app's browser panel it fell to 80 % although one frame took about 2 ms |
| The 3D model is light enough | about 490,000 triangles and 2,000 objects; 3 MB compressed, before textures |

Phones were not measured. The S26 result has to come from a test on the phone itself.

## Approaches
1. **Fully live 3D with light calculated in Blender (chosen).** No steps, no swaps, any angle. Slightly less photographic than version 2.
2. Live while moving, Blender picture at rest. Rejected: keeps a visible change at every touch.
3. More pictures, blended. Rejected: heavy, ghosting, no free angles.

## The journey (one page)
1. **Closed device.** Name and introduction, as now.
2. **Scroll opens it.**
3. **Five stops:** Code projects, Studies, Axiom, Unifestival, Earlier experience. The camera travels from part to part. Each stop has a title, a few lines, the part's own toy and an "Open" button.
4. **Open** (changed twice on 2026-12-23 at the user's request: no side panel, and no camera cut). A click scrolls the page to the part, past everything in between. The part plays its own animation of about two seconds while the page goes on, without a stop, into a full-page chapter; the animation ends in the live window at the top of that page. The five animations: circuit layers rise and send signals; the wheel leaves its axle and makes two turns in the air (an orange index mark shows the rotation); the speaker cone jumps out of its basket on five beats; the lamps go dark, sweep, then all light up; the modules slide out like drawers. A turn of the wheel the other way takes over at any moment. Scrolling back past the part, Escape or the button closes the chapter. With reduced motion there is no animation.
5. **Ending.** The camera pulls back, the device closes, and the contact links appear beside it.

**Scrolling.** The wheel pushes the page freely, friction slows it down (inertia), and only when it has almost stopped the closest anchor draws it in like a magnet. Every place is an anchor; inside a chapter there is none, so the page stays where the reader leaves it. All menu links and buttons travel by scrolling too. On a phone the browser does the same with its own inertia and scroll snapping. The numbers are DRAG, PULL and CATCH in site.js.

The menu jumps to any stop. Every chapter keeps its own link, and the browser's back button works.

## Handling the device
- Turn it in every direction, with weight and momentum. It comes back to the front when you scroll.
- Pull any part along the rails. It springs back, or stays out if pulled far enough.
- Small parts work directly on the device: speaker cone, studies wheel, stage lamps, keys, dial, red button.
- The cursor stays a lamp.
- Phone: up and down always scrolls. Sideways turns the device. Two fingers tilt it.
- Everything is also possible with the keyboard.

## Look
- Same shape, parts and colours. Detail is added only where the free camera now gets close: back, underside, inside.
- Light and dark modes stay. The studio is light or dark; the inside of the parts is dark in both. Red belongs to Axiom and the power button.
- No ice, no glass blocks, no template look.
- Type: IBM Plex Sans for titles and text, IBM Plex Mono for labels, hints and data. Part labels are at least 16 px on a computer, on a solid plate.

## Technical choices
- three.js with WebGL. Geometry exported from the existing Blender file.
- Soft light and contact shadows are calculated in Blender and stored in textures, one set per mode. Reflections and the lamp are live.
- Repeated small parts are merged or drawn as copies, to cut 2,000 objects to under 150 draw calls.
- Native scrolling. The page reads the scroll position and smooths only the camera, once. Version 2 smoothed twice.
- Sharpness adapts to measured graphics time, not to the display's refresh rate.
- Drawing stops when nothing moves or the page is hidden.

## Targets
| | Target |
|---|---|
| Computer | follows the display's refresh rate on the user's PC |
| Galaxy S26 | never under 60 images per second, 120 where possible |
| First view | under 2.5 MB |
| Everything | under 8 MB on a computer, under 5 MB on a phone |

Slow devices get the same device and interactions with fewer details and effects. Still pictures appear only when 3D does not work at all.

## Order of work
1. **Look test, needs approval.** The live device alone, closed, open and turning, light and dark, next to the version 2 pictures. Tested on the S26 by the user. Nothing else is converted before the user says yes.
2. Handling: turning, pulling parts, small parts.
3. The journey, the five stops, the ending.
4. Full chapters, phone layout, slow devices, reduced motion.
5. Independent review in a browser, fixes, repeat.

If the look test fails, stop and choose again between the approaches.

## Not included
New text content, a redesign of the device, and moving the site to verral.net. Version 2 stays online at its link until version 3 is approved; the look test gets its own private link.

## Sixth round (23 December 2026): softer scroll, darker studio, X-ray lens, Axiom as a long page

Asked for by the user: a weaker magnet that acts only when the page stops close to a place, with slow inertia; clicks go straight to a part; a chapter is a normal long page that the object leaves upwards; darker dark mode, better light, bloom, haze and grain behind the objects; a better hover effect on the closed device. One chapter first (Axiom); the other four follow when it is approved.

- **Scroll** (`site.js`): `DRAG` 2.1, `PULL` 2.6, `REACH` .13 screens. One notch rolls out for about 1.8 s. Outside the reach the page stays where it stops, so the texts of a place are readable up to about .3 screens from it. The phone has no CSS snapping any more; the same magnet acts there.
- **Direct clicks**: `go()` puts the page at the new place at once and `device.leap()` flies the camera straight there. `landing` holds what comes next: the part performs for .85 s, then the page scrolls on.
- **Finish** (`finish.js`): bloom in five steps, haze and grain only behind the objects (the scene writes 1 into alpha for objects and 0 for the studio), then the Blender colour look. All strengths are in `FINISH`, day first, night second.
- **Lens** (`materials.js` `uLens`, `uSlice`): on the closed device the near side of the shell is cut away around the pointer. From the side the lens shows a section through the parts (`TUNE.slice`), with hatched cut faces. It closes near the dial and the power button, during a drag, and with reduced motion.
- **Long chapter** (`pieces.js`, `tool.page` in `chapters.js`): the rest of the device dissolves (`uGone`), its part rises and turns away with the scroll, and the slots in the page (`.slot[data-set]`) are filled with the real pieces of the part. `CUT`, `APART` and `SETS` describe the speaker; another chapter needs its own tables.

## Seventh round (23 December 2026): five long chapters, live

- All five chapters are long pages. The first piece in each is the part taken apart; further down single pieces come back in `.slot[data-set]` places. `pieces.js` cuts them out of the device model.
- Pieces are prepared while nothing moves, one material at a time, so the page is never held for more than about 0.3 s. A chapter that is asked for early skips the queue.
- The page keeps drawing for 0.7 s after each move, because a piece seen for the first time can miss its first picture.
- Code projects shows real screenshots with invented data, and the Axiom DJ mask as a 3D model (`assets/mask.txt`, made by `tools/mask.py`).
- Bright metal is held back at night, and edges are darkened by day, so lettering stays readable.
- `tools/build_public.mjs` makes the public site: three.js and fonts included, security headers, redirects from old addresses. It renames the 3D data to `.bin`, because FTP programs damage binary `.txt` files.
- Live on verral.vercel.app and 113xa.net. `src/v3_live.js` with `BASE=https://…` tests a live address.
- Not measured: the frame rate on a Galaxy S26, Safari and Firefox.
