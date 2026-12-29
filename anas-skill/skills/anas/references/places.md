# Places, words and pop-ups

Contents: the owner's rule, planning, quality bar, building a place, putting people in it, words, pop-ups, checks.

## The owner's rule (29 Dec 2026)
After a full 15:30 video the owner said it always felt like the same place, in this video and in all the earlier ones; that the words on screen and the things that pop up needed developing; and that quality must reach the reference videos. Shown the new lift and classroom, they said: this is the quality to rely on, every story in different places with different colours, according to the nature of the story.

What had gone wrong: one room (same window, picture, shelf, door) was reused with different wall colours, plain gradient cards stood in for places, and all text was one yellow style.

## Plan places before drawing
The story decides. Ask what world it belongs to: a sea story has decks, cabins, a storm, a harbour market; a school story has a yard, a bus, a lab, a stage. Do not start from the places already in `sets.py`: they belong to the lift story and are there to teach the method. Reusing them would recreate the complaint.

Write this table and keep it with the project:

| Level | Place | What is different (shape, layout) | Time and light | 3 colours | Camera | Words |
|---|---|---|---|---|---|---|
| 1 | grandfather's balcony | open side, city behind | sunset from behind | coral, teal, gold | low, 33 mm | whisper |
| 2 | stairwell | square spiral | noon from the skylight | cream, orange, green | straight down | none |

- About one new place per level plus 3-5 single-shot places: 10-14 for 5-6 minutes, about 20 for 15.
- No place on screen for more than about 20 s in a row. When the story must stay, change angle, distance, time of day or weather.
- Neighbours in the table differ in at least three of: indoor/outdoor, shape, light direction, time of day, main colour, camera height.
- Home may return, but as different rooms and angles, and it changes with the story.
- 1-2 style shifts per video where the story gives a reason: a tale told as paper cut-outs, a memory as phone footage, lost time as ink. The hero stays recognisable.
- Compare with the previous video's sheet: a viewer should not take one for the other.

## Quality bar
`assets/quality-places.jpg` (15 places) and `assets/quality-scenes.jpg` (hero and words in four). They have:
- Real materials: grain, brushed brass, tiles, cloth folds, reflections. No bare single-colour walls.
- A light with a source: sun through a window with its pattern on the floor, a lamp, neon, plus a soft fill from the other side.
- Lived-in detail that tells the story: pots, laundry, posters, drawings on the fridge, scattered toys.
- Three depths: something soft near the lens, the action, a real view outside.
- 3-4 colours that belong together, one accent.

## Build a place
`scripts/new_places.sh <project>` adds the kit (Blender runs on the CPU, free). Then in the project:
1. **Pictures** (signs, posters, labels, tiles, crowds) are SVG in `plates/tex_defs.js`, `TX.name=()=>[w,h,svg]`; `node plates/tex.js [name]` makes them. Arabic is written here, so it is always joined and correct. Some crowd pictures use the cast functions from `props.js`.
2. **The place** is a function in `plates/sets.py` with `@place`. Read two of the examples nearest in type first. Units are metres, x right, y away, z up.
   - Shape: `wall(..., holes)`, `box`, `lathe` (round things), `tube`, `sheet` (cloth), `img` (picture), `frame`, `books`, `pot`, `bush`, `vine`, `tree`, `chair`, `armch`, `cup`, `kettle`, `bulb`.
   - `M(colour, kind)`: paint plaster wood planks brick metal mirror glass cloth stone leaf emit img check.
   - Light: `world(top,bottom,k)`, `sun`, `area`, `point`. `fg()` ... `fg(False)` marks the things near the lens.
   - `camera(from,to,mm)`; `stand('k',x,y)` marks where the hero stands; end with `plate(name)`.
3. `Q=.3 bash plates/run.sh name` for a draft, look, fix, then `bash plates/run.sh name`. In the lift story a finished place took roughly half a minute to two minutes to render.
4. `.venv/bin/python plates/pack.py` prepares them for the film page.
5. Give the place its light on people: a line in `LT` in `eng.js` (`rim`, `sh` shade, `sd` side 1 or -1, `am` tint, `bo` floor bounce). Without it people look pasted on.

## Put people in it
The film page is `places.html`; `r.js` and `render.sh` work as before. Try it: render kitchen, balcony, clocks and ruin, pack, copy `shots-demo.js` over `shots.js` and `tl-demo.js` over `tl.js`, then `node r.js s st 1.6,4.4,7.6,11`.
```js
S[2]=(t,d)=>({w:plate('balcony')+kf({...at('k'),eyes:'sad'}), o:whisper(t-.2,960,250,'...'), c:push(t,960,590,1,3)})
```
- `plate(name)` first, then people. `at(stand)` gives x, feet and size for the hero, `atg(stand)` for others; add `{dx,h}` to shift or resize.
- The camera moves in depth: near things slide more than far ones. Keep zoom under about 1.3 for a wide picture; for a close-up make a closer camera on the same place.
- `fx.js` works unchanged. `plate(name,{ex,sat,tint})` changes the light for one shot.
- `a:` and `b:` draw pictures behind and in front of people: `{n:'cal1',x,y,s,r,d}`.
- `eng.js` was tested with stills and a short run of frames, not yet with a whole film: check motion on a 10 s render before the full one.

## Words (`type.js`)
Choose by meaning, use at least four per video, and never the same one twice in a row.

| Call | For | Goes in |
|---|---|---|
| `slam(t,x,y,word)` | shock, punchline; falls, squashes, dust. Shake the camera at +.14 | `o` |
| `sign(t,x,y,word)` | names a place; swings in on ropes | `w` |
| `neon(t,x,y,word)` | night, shops, temptation | `w` |
| `write(t,x,y,word)` | thought, list, note; a pen writes it | either |
| `whisper(t,x,y,word)` | secret, loss, memory | `o` |
| `glitch(t,x,y,word)` | time or reality breaks | `o` |
| `ptag(t,x,y,label,value)` | age, day, count | empty corner |

- t = seconds since the word is **spoken**: `slam(t-WO[n-1][3],...)`. `{life:2}` makes it leave by itself.
- Even better, build the word into the place as a picture: graffiti, a shop sign, a cake, a calendar.
- One idea at a time, 1-3 words, never over a face or other text. Not every line needs one.
- Whole words only: splitting Arabic into letters breaks the joins.
- A phrase that returns through the story gets its own design that develops (small and playful, then heavier).
- New treatments are welcome when the story suggests one: chalk, embroidery, smoke, footprints.

## Pop-ups
`popIn(t,x,y,svg,how)` with `drop slide unfold spin grow`. Heavy things drop, paper unfolds, plants grow, fast things slide. Pick per object; the same scale-in every time is what looked cheap. Add one light sound to the visible hit.

## Checks before the full render
- [ ] Contact sheet with one still per place: does each look like somewhere else at a glance? Any two that could be the same room: rebuild one.
- [ ] Beside `quality-places.jpg`: as rich? If not, add material, light and detail before going on.
- [ ] Beside the previous video: different world?
- [ ] At least four word treatments; nothing covers a face, a prop or other words at any moment.
- [ ] Characters lit from the same side as the place, feet on the floor.
- [ ] The owner has seen a picture of the places, then the short sample, before the full render.
