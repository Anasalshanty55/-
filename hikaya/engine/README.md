# محرك «حكاية»
- التثبيت: `npm install`
- بناء المشهد ثلاثي الأبعاد بعد تعديل `hk3d.src.js`: `npm exec esbuild -- hk3d.src.js --bundle --minify --format=iife --outfile=hk3d.js`
- `node render.js stills` يرسم الإطارات 01 لين 09 (أو `stills 03,05`).
- `node render.js sheet <مجلد> [1,2,3]` لقطة من كل مشهد للمراجعة.
- `node render.js clip <رقم اللقطة> <من ثانية> <المدة> out.mp4` فيديو صامت 1920x1080 / 30.
- `node cast.js` لوحة الشخصيات.
- التوقيت في `../01-philadelphia/video/timeline.js` يكتبه `../pipeline/align.py` من الصوت. اللقطات في `shots_a.js` (1-18) و`shots_b.js` (19-48) و`shots_c.js` (49-71)، والقطعات الإضافية في `cuts.js`.
- `scenes.js` الديكورات المشتركة، `people.js` الشخصيات، `hk3d.src.js` البحر والسفن والنار، `lib.js` و`sets2.js` من محرك أنس.
- `node render_all.js <مجلد خارج المستودع> 4` رندر كامل يكمل من وين وقف (لإعادة لقطة امسح `shots/NN.mp4`).

## الحلقة كاملة
`bash ../pipeline/build.sh <مجلد خارج المستودع>`: محاذاة الصوت، الأصوات والموسيقى، المزج، الرندر، التجميع والفحص. يحتاج numpy و scipy.
- السرعة: `tempo` في `../pipeline/config.json`.
- تبديل سطر من الصوت: حط `voice/replacements/NN.wav` (رقم السطر) وشغّل من جديد.
- مؤثرات وموسيقى كل لقطة: `../pipeline/cues.json` (رقم اللقطة + ثانية داخلها أو نسبة).
