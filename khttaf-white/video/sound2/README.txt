Arabic sound, stage 5.  Needs: fluidsynth fluid-soundfont-gm ffmpeg; python: numpy faster-whisper mido (+ supertonic for the local voice).
passages.py  -> text/p1..p6.txt (narration), *.lines.txt (alignment), sample.txt
sample:   python voice_supertonic.py M1 text/sample.txt take.wav 1.06 ; python build.py OUT --sample take.wav
full:     one take per passage, then python build.py OUT p1.wav ... p6.wav  -> OUT/mix.wav + tl.js/tl.json
          copy tl.js/tl.json into the engine folder, delete fr/ (all shot times change), render, mux mix.wav.
Tested with the old takes (technical test only): 239 starts, all shots render stills without errors.
