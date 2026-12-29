---
name: anas
description: سكيل أنس - أسلوب وإنتاج فيديوهات قناة خطّاف KHTTAF كاملة، من الفكرة للسكربت للصوت للرسم والتحريك والرندر والتسليم، ومعاها محرك جاهز (شخصية خطّاف 2D فوق ديكورات 3D بإضاءة وظلال وكاميرا وحركة مرنة). استخدمها لأي فيديو أو قصة أو جزء جديد أو صورة غلاف أو تعديل فيديو لقناة خطّاف، ولما يقول المستخدم «أنس» أو «سكيل أنس» أو «ابدأ الجزء الثاني» أو «دير فيديو جديد» أو «نفس الأسلوب»، حتى لو ما ذكرش اسم السكيل. Use for any new KHTTAF YouTube video, story part, hook, ending, thumbnail, title or caption, and as the default design style.
---

# أنس: إنتاج فيديوهات خطّاف

This skill holds everything agreed with the channel owner while making «ماذا لو كل كذبة تقولها تصير حقيقة؟», plus the engine that drew it. Start from the engine; rebuilding it costs hours and loses the look the owner approved.

## With the owner
- Reply in Arabic, Libyan dialect, short and plain. The owner is not a programmer: deliver finished files, not steps.
- "ابدأ" or "عاود" means go to the finished video. Ask only what is truly theirs to decide.
- Before a full video, send one short sample (about 30-40 s: voice, music and effects together with picture) and wait for approval. Apart from that sample, never send a partial video unless asked; the owner said to send it once it is complete («أول ما يكمل ابعت»).
- Use the `makki` skill alongside this one for titles, description, hook wording and retention.
- Ask before spending ElevenLabs credits, and state cost and balance. Drawing and rendering cost nothing.
- Be honest about limits: you cannot hear the audio, so ask the owner to check pronunciation.

## Fixed choices
| Item | Choice |
|---|---|
| Hero | KHTTAF himself in every video: perfectly round glossy black head, solid white expressive eyes, no hair or brows, **white** open hoodie with **blue** drawstrings (since 27 Dec 2026), black tee, baggy black cargo pants, blue sneakers with white soles, thin pale rim light. `assets/character-reference.webp` shows the shape, but its blue hoodie is outdated. Never a white-headed hero |
| Format | 1920x1080, 30 fps, regular YouTube, not Shorts, unless asked |
| Length | 5-6 minutes a part; long stories in 2-3 parts, each ending on a cliffhanger |
| Voice | Always the best storyteller for this story, chosen fresh each time (owner, 28 Dec 2026), not one fixed voice. How to choose: `references/sound.md`. Whole paragraphs uncut |
| Sound level | Music and effects light: at least 22 dB under the voice and dipped while it speaks |
| Cover | Glossy 3D night style, never a video frame. See `references/story.md` |
| Look | 2D character in rich Blender-rendered places, with depth, real shadows, moving camera and springy motion, never flat 2D. **The quality bar is `assets/quality-places.jpg` and `assets/quality-scenes.jpg`**: look at both before drawing |
| Places | A new set of places for every story, chosen from what the story is about, and a clearly different place every few shots. Never the same room in another colour. `references/places.md` |
| Words on screen | Designed and animated by meaning, several treatments per video, never one style throughout. `references/places.md` |
| Ending | Professional like / subscribe / bell / comment-question outro, spoken by the narrator, then a card for the next part |
| Slogan | كل سؤال وراه حكاية! |

The flat 2D look of the first version was replaced at the owner's request, and on 29 Dec 2026 so were the simple Three.js rooms that followed it: in a 15-minute video the owner felt it was "always the same place" with plain words. Do not go back to either. `style-frame.jpg` and `style-sheet-*.jpg` now show only the acting and characters, not the backgrounds to aim for.

## Workflow
1. **Idea.** Original "ماذا لو" ideas nobody has published, with a hook, escalation and twist. Offer about 8, let the owner pick a number. See `references/story.md`.
2. **Hook and ending first.** Read `references/lessons.md`. Choose the hook shape (ladder or clue), write the first 60 s with its recipe, then the twist, the callbacks and the exit image.
3. **Script.** One line per shot, `spoken | what is seen`, about 68 lines for 5-6 min, in 6-8 numbered levels with 2-3 running gags. Get the story approved.
4. **Place list.** Before any drawing, write the place table in `references/places.md` (level, place, time of day, colours, camera, words). Build 3-4 places as drafts and send the owner one picture of them: it costs minutes, while finding out after a full render cost a day.
5. **Voice.** After approval of the credits: `references/sound.md`. Then the short sample for the owner.
6. **Project.** `bash scripts/new_project.sh <folder>` and `bash scripts/new_places.sh <folder>`, then `timeline.py` turns voice + script into `tl.js` (shot starts).
7. **Shots.** Append one `S[n]` per line to the project's `shots.js` (its first lines define `S`, `kf`, `kb`, `gf`; keep them), using `references/engine.md` (camera, transitions and impact helpers in `fx.js`). The worked example is `assets/example-part1/shots.js`: search it for a similar shot before inventing one.
8. **Hook and ending check.** `node r.js c x` for the cut pace, stills of 0, 1, 3, 5, 10, 15 s and of the last 30 s; tick both checklists in `references/lessons.md`.
9. **Check stills.** `node r.js s st all && bash sheet.sh st sheet.jpg`. Two stills per shot. Look at every sheet and fix against the list in `references/style.md`. Then check motion with 6 consecutive stills 0.066 s apart on pose changes, impacts and whips.
10. **Sound.** Effects, music, mix: `references/sound.md`. `mix.py` must pass its level check.
11. **Render.** `bash render.sh out.mp4` in the background. Six minutes took about 35 min with 4 workers. Existing frames are kept; after changing a shot, delete only its frames from `fr/`.
12. **Final check.** `python3 check.py out.mp4` (a planned black `dot` hold shows as black/frozen: that one is expected), then view a contact sheet of the finished video. Fix, re-render only those shots.
13. **Deliver** the MP4, then title, caption, hashtags and cover (`references/story.md`).

Run independent slow commands in parallel. Rendering files are temporary in a cloud session, so deliver results as they are finished.

## References
- `references/places.md`: planning, building and lighting places, putting characters in them, words and pop-ups. Read before the place list.
- `references/lessons.md`: hooks (templates, second-by-second recipe), endings, pacing, camera, transitions, effects, sound, with evidence. Read before the script.
- `references/style.md`: visual and motion rules, and the mistakes already made and fixed. Read before drawing.
- `references/engine.md`: functions, characters, sets, camera. Read before writing shots.
- `references/sound.md`: voice, timing, effects, music, loudness.
- `references/story.md`: story craft, publishing package, and the state of the current three-part story. Full scripts in `assets/story/`.
- `references/channel-data.md`: the channel's own numbers (28 Dec 2026) and what they suggest. Advisory: read when choosing ideas, titles, covers or posting time; it overrides nothing above.
