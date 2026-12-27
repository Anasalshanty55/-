# محرك «حكاية»
- `npm install && npm i playwright` ثم `npm exec esbuild -- hk3d.src.js --bundle --minify --format=iife --outfile=hk3d.js`
- `node render.js ../01-philadelphia/frames` يرسم اللقطات الست، و`node cast.js` لوحة الشخصيات.
- `hk3d.src.js`: السماء، البحر، الفرقاطة، القوارب، المدينة، القلعة، البوابة. `people.js`: الشخصيات والمؤثرات. `frames.js`: المشاهد.
- `lib.js` و`sets2.js` نسخة من محرك أنس. ملف `character/sheet.html` يحتاجهم.
