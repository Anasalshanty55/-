# Engine

`render(t)` is pure: same t, same picture. World is 1920x1080, origin top-left; the floor is usually y=900-1000.
Files: `lib.js` (drawing, people), `khttaf.js` (hero), `props.js` (cast, props, shared sets), `sets2.js` (3D set commands, acting, finish), `fx.js` (camera moves, transitions, impacts), `w3.src.js` (Three.js sets; rebuild `w3.js` with `npm exec esbuild -- w3.src.js --bundle --minify --format=iife --outfile=w3.js`), `post.js` (lights the props), `meta.js` (per-shot overrides), `shots.js` (first lines are base helpers; append your shots below them), `tl.js` (timing).

## A shot
```js
S[12]=(t,d)=>({w: palR()+kf({...})+gf(serv,{...}), c: Z(t,d,[960,620,1.1],[960,600,1.25]), l: light(960,400,1500,'#ffca8a',.4,.2)})
```
t seconds in the shot, d its length. `w` = one set command first, then characters and props back to front. `c` = camera {x,y,z}. `l` optional light. Cut inside a shot with `if(t<d*.5)return {...}`. One set per returned frame.
Helpers: `Z(t,d,from,to)` linear camera, `mv(k,from,to)`, `span(t,a,b)` eased 0..1, `ease back lerp clamp cl`, `wob(t,freq,amp)`, `rnd(i)`, `shk(t,at,amp,dur)` spread into c, `G(x,y,scale,svg,rot)`, shapes `R C E P L`, text `X(x,y,text,size,color,{st:outline,ltr:1})`.

## Camera, transitions, impacts (`fx.js`)
A shot may also return `o:`, a screen overlay above the camera: `{w,c,l,o}`. Join overlays with `+`. All are pure in t.
| Call | Does |
|---|---|
| `c: push(t,x,y,z,4)` | constant push-in, 4% per second (negative pulls out) |
| `c = punch(c,t,at,x,y,z)` | hard jump closer at `at`, then creeps |
| `c = pull(t,a,b,[x,y,z],[x,y,z])` | eased move between two framings, for reveals |
| `c = whip(c,t,d,{out:1})`, next shot `{in:1}` (`y:1`, `sgn:-1`, `dur`) | whip pan with directional blur |
| `o: impact(t,at,x,y)` | negative ink frame, ink frame, white wash, speed lines, ring. Add `...shk(t,at,24,.35)` to `c` and the `impact` sound at `at` |
| `speedLines(x,y,k)`, `ring(t,at,x,y)` | radial lines; shockwave |
| `dim(k)` | darken (anticipation, fade out) |
| `motes(n,col,rise,op)`, `rays(x,y,k)` | drifting bubbles/dust; light shafts |
| `wipe(t,d,{out:1})` then `{in:1}` | bubbles or clouds cover the cut |
| `sink(t,d)` | tilt down into black at the end of a shot |
| `dot(x,y)`, `iris(t,a,b,x,y)` | black hold with a dot; circle opens (draw `dot` after `iris`) |
| `counter(x,y,label,value,k)` | level/year badge with Arabic digits (world, in `w`; k 0..1 pops it in) |

```js
S[1]=(t,d)=>{let c=push(t,960,640,1.05,5);c=punch(c,t,1.9,960,600,1.9);c=whip(c,t,d,{out:1});
 return{w:city({night:0})+road()+kf({x:960,fy:lerp(330,985,clamp(t/.8)**2),s:1.25}),c:{...c,...shk(t,.8,24,.35)},o:impact(t,.8,960,940)}};
```
`node r.js c x` prints how often the picture changes (first 5/15/60 s, median and longest shot).

## Hero
- `kf({x,fy,s,...})` feet on fy (whole body). `kb(x,headY,s,{...})` framed by head (close-up, s 1.6-2.4). `kh(x,y,s,{...})` head only. `khttaf({x,y,...})` y = hip (sitting, riding, lying).
- eyes: cool angry wide open sad tired think happy closed glasses. mouth: none grin smile frown gasp open small. `talk:1` moves the mouth. `look:[-1..1,-1..1]` adds pupils.
- Arms aF (far) and aN (near): `[shoulder,elbow]` degrees, or `{to:[x,y]}` world point, or `{pos:[x,y],b:1|-1}` relative to the body. Hands hF/hN: fist open thumb point. `armsFront:1` draws the far arm over the chest.
- lean, tilt (head), rot (whole body), `wind:1` hood and jacket fly, `noLegs`, `legsFront` (sitting), dir -1 faces left. `...walk(t)`, `...run(t)`.
- After drawing, `khttaf.F .N .H` are world points of far hand, near hand, head: attach props there.
- Thumbs up: `aF:{pos:[132,-150],b:1},hF:'thumb',hrF:40,armsFront:1`.

## Others
`gf(fn,{x,fy,s,dir,face,acc,aF,aN,top,...})` with fn: sal (Salem, mustard shirt), mgr, lord, serv, noah, dad, mum, boy, doc, mom, boss, pal, kid. They are smaller: s 1.35-1.5 matches the hero at 1.05.
face: eyes open wide closed happy tired sad swirl; mouth smile grin flat frown wavy small open O cry smirk; brow -1 sad..1.8 furious; talk, blush, tear, sweat, bags. Named hand targets: `{to:'chin'|'face'|'head'|'mouth'|'cheek'|'hip'}`. New person: copy a line from props.js with new colours and accessory. `crowd(y,n,s)` for a cheering row.

## Sets
These Three.js sets are the older, simpler ones: fine for a quick insert or an abstract card, not as the main places of a video. Use Blender places (`places.md`).

| Command | Place |
|---|---|
| `palR()` | palace hall; `+W3w(x,'money'|'garden'|'tower')` big window |
| `hall()` `+stairs()` | dark landlord hall |
| `room({})` flat, `shop()` clocks, `kitchen()`, `clinic()`, `bedroomF()`, `works(t)` gear room | interiors |
| `city({night:0})` day, `city({})` night, `city({lit:1})` lit windows, `+road()` | street |
| `wet()` + `rain(t)` on top | rainy park |
| `setB('city',{park:1,bare:1})` | green park |
| `+palace(x,900,s)`, `+tower(x,900,s,{shop:1,on:1,h,m,r})` | landmarks added to a city |
| `pgate()` palace door, `setB('stadium',{})`, `setB('tdoor',{},{p:{open:0..1}})` | special |
| `col(a,b,{gears:1,sp,gc} / {table:1} / {earth:1} / {clouds:1} / {stage:1})` | gradient with depth, for cards and abstract shots |
| `C3({fov,p:[x,y,z],l:[x,y,z],roll})` after `tower(...)` | free 3D camera, no characters in frame |

Props: desk table bike stack bills conf pizza pbox sand book bag candle quill sofa lamp shelf fridge clock digi bubble lab badge dino dHead photo bedF gbed gear. `lit(svg)` lights hand-drawn 2D parts.
Need a new place? Add a kind to `ROOM`/`MK` in w3.src.js, built from box, cyl, sph, wood, window3, pic, door3, books like its neighbours.

## Overrides and commands
- `M[n]={fy,yaw,bl,o,c3,p,lk,f}` in meta.js: floor y, set rotation, blur, set options, 3D camera, params, light look, css filter.
- Stills at chosen times: `node r.js s dir 3.2,8.5`. Frames: `node r.js f fr 30 0 245`.
- `ERR ...` lines are script errors, fix them first. `let`/`const` names already in the engine cannot be declared again in shots.js.
- Avoid a random or frame-counting value inside a shot; it breaks parallel rendering.
- Extra tools that worked beside it: Remotion, HyperFrames, gl-transitions (501 shaders), tsParticles, animejs. Use them for title cards, transitions or particles; keep this engine for the hero and sets.

To render the example: copy `assets/example-part1/shots.js` and `tl.js` into a new project. `cues.py` there is the original sound cue list, for reading only.
