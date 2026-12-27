English and French tracks: Supertonic-3 (Supertone), preset voice M1, run locally on CPU.
Code MIT, model weights OpenRAIL-M: commercial use allowed, output not claimed by Supertone; licence Attachment A requires saying clearly that the voice is machine generated.
Rebuild: pip install supertonic soundfile; python gen.py <en|fr> <work>; python verify.py <en|fr> <work> (needs faster-whisper); python mix.py <en|fr> <work>
