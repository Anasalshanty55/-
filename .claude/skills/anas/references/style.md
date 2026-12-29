# Look and motion

Learned from three videos the owner sent as the standard to match (youtu.be/JVcpgufS6bE, saJPYKLEAKY, Pzto4sN0fkM). Only frames could be studied, not playback, so the motion rules are our own interpretation, later delivered in Part 1. Take the level of finish from them, never their characters, scripts or scenes.

## Picture
- Flat outlined character on a real 3D set. The contrast makes the hero readable and the world rich.
- Every set has a light with a reason, cast shadows, depth in layers (near object, action, wall or street, skyline) and one clear accent colour.
- Characters get shade, a rim light on the lit side, a pale outline and a skewed floor shadow. The engine does it.
- Close-ups blur the background; wide shots stay sharp. Automatic from character scale 1.35.
- Every story gets its own places, and they keep changing (`places.md`). A new wall colour is not a new place.
- Text is short and only when it is the joke or the information, in a treatment chosen for its meaning (`places.md`). No subtitles unless asked.

## Motion
- The camera always drifts: about 4-5% push-in per second, or a tilt or pan; punch-ins, pull-backs and whips from `fx.js`. Nothing is still except a planned hold before a reveal. Targets in `lessons.md`.
- Pose changes are steps in the code (`t<d*.5?[a]:[b]`). The engine turns every step into a small wind-up, overshoot and settle, so do not ease them by hand.
- Eye changes give a small squash and stretch. Breathing and blinking are automatic.
- Something new about every second: a pose, an expression, a prop, a sound.
- Aim for a median shot of 2-3 s: a 5 s line needs two or three cuts inside the shot.
- Sharp story measure on screen (level, year, depth): `counter`.
- Camera shake 0.3-0.7 s only. A 3.9 s shake in Part 1 was unpleasant and had to be redone.
- Show literally what the voice says at the moment it says it. Use word offsets `WO[n-1]`.

## Check every still for
- Head or clock cut by the frame top; the thing the joke hangs on hidden behind trees, badge or a bubble.
- Hands: the arm really points at or holds its target, no arm folded across its own chest by accident.
- Someone behind a table: body must not show below the tabletop. Use `desk` with a closed front.
- Props covering a face; bubble text overlapping its picture.
- Plain flat areas (one colour, no depth): add gears, table, windows, a lamp or shelf, and wrap 2D sets in `lit(...)`.
- Overexposed glowing objects at night; grey clouds that should be white.
- Words, counters or signs covering a face, a prop or other words. In the 29 Dec video the age counter sat on other text for whole scenes.
- Someone sitting: hips on the seat and feet on the floor (`...sit`), not floating above the chair.
- Within one continuous scene, keep the place readable when cutting: change angle and size, so it does not look like a jump to somewhere else.
- Shadow of one object drawn across another in a confusing way (chandelier over the painting).
- The hero never changes shape or clothes. Rich clothes are worn only if the story says so.
