# Voice, timing, effects, music

## Owner's rules (they override anything older)
- Narration always clear. Music and effects light: at least 22 dB under the voice while it speaks. `mix.py` enforces and prints this.
- Keep whole paragraphs of narration uncut. Never slice the take line by line with silence between lines: the owner hated the choppy result.
- The owner hears and approves a short sample (voice, music, effects together) before a full video.

## Voice
- **Always pick the best narrator for telling the story** (owner's rule, 28 Dec 2026). Choose it yourself; do not hand the owner a list of voices.
  1. From the script, note what the story needs: mood, age, energy, dialect (Gulf by default).
  2. Look at the voices really available now (`creative_list_voices`, and Google AI Studio voices). Shortlist 2-3 Arabic voices described for narration or storytelling, with natural pacing, clear letters and a range from joking to tense.
  3. Compare them on the same short passage of the script (hook + a joke + an emotional line). Ask before spending credits on it. Transcribe each: reject wrong words, repeats, cut endings and directions read aloud. You cannot hear them, so say the choice rests on descriptions and transcripts.
  4. Send the best one inside the sample (voice, music, effects) and say in a line why. Go on only after the owner approves how it sounds.
  5. Keep one narrator through all parts of the same story.
- The one to beat: ElevenLabs "Nasser AlJubaily - Authentic Saudi Pro" (approved by the owner), voice_id `cFUFIbKkO2iZFwS8cRnY`, model `eleven_v4`, about 1 credit per character. Check the live balance, state the cost, wait for a yes. A repeated call charges again. A free plan may not include commercial rights: say so before monetising.
- Send whole paragraphs (a level or a scene at a time), with tags where feeling changes: [dramatically] [curious] [warmly] [playfully] [chuckles] [excited] [suspenseful] [sad] [breathless] [whispers]. Commas and "..." give pauses inside the take.
- Without a paid plan the owner said to use Google AI Studio through Zapier (`generate_audio`). Voice Fenrir was disliked; Achird was used but is not approved yet, so let the owner hear it first. It can read style directions aloud and repeat sentences: put no directions in the text and check every take by transcription. Its free daily request limit is small (10 a day was seen for one model).
- Aim for 145-160 words per minute.
- Get word timings by speech-to-text (`eleven_scribe_v1` or a local whisper); save as `words.json` [{text,start,end}].

## Timeline
`python3 timeline.py script.txt words.json vo.mp3 [--gaps gaps.json]`
By default the recording stays exactly as spoken; the script only finds where each shot starts. `gaps.json` adds silence after chosen lines: only at paragraph ends, before a reveal or a hit, 0.4-1.2 s, a few times a video. If it lists lines to CHECK, the transcript missed them: correct words.json, since a wrong start puts pictures out of step. For an outro add its lines as the last shot, or use `--tail`.

## Effects and music
All synthesised, so no copyright claim. `python3 sound.py --list` names the effects. Fill `cues.json` (format in the head of sound.py): a sound on each visible hit, `impact` exactly on `impact(t,at)`, `swish` on whips, `bubbles` on wipes, `boom_soft` on `sink` or the title reveal, near-silence before a punchline. Not every cut needs a sound. Music mood follows the level (fun, warm, sad, myst).
Then `python3 sound.py cues.json && bash mix.sh`.
`mix.py` sets music about 21 dB and effect peaks about 17 dB under the speech level, dips both further while the voice speaks, caps single hits, and masters to about -14 LUFS with peak under -1 dB. It exits with an error if the voice is not at least 22 dB clear (median). The cue gains only set effects relative to each other.
