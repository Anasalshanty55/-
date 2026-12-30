# Akher Hares - state: finished (Roblox skill engine, 1080x1920, 30 fps, 148.4 s)
- Source: roblox/ (copy these files over a fresh copy of the roblox skill template; engine-hooks.diff for the 2 touched engine files).
- Build: make_shots.py -> mix_audio.py (--bed-db 27) -> render.sh; cover: still of projects/akher/cover.json.
- Open: sneakers read white in the video (blue fix is in khttaf.ts, needs a full re-render, about 30 min of rendering).
- Older files in this folder (eng.js, shots.js, war_places.py, kit.py ...) belong to the abandoned 2D/Blender draft.

## v2 (fix list)
- Gaits follow distance (src/engine/story/gait.ts); check_feet.ts measures planted-foot drift.
- Narration second paragraph re-recorded (Gemini TTS Algenib, atempo 1.13) for a clearer pronunciation; timings via align.py + fix_timing.py.
- Audio: mix_audio.py, then linear gain to about -15 LUFS with a limiter (no dynamic loudnorm, it raised the gaps).
- Output: qalaa/final/akher-hares-v2.mp4 (scratchpad, not in git).
