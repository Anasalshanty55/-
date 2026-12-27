# محرك «حكاية»
- التثبيت: `npm install`
- بناء المشهد ثلاثي الأبعاد بعد تعديل `hk3d.src.js`: `npm exec esbuild -- hk3d.src.js --bundle --minify --format=iife --outfile=hk3d.js`
- `node render.js stills` يرسم الإطارات 01 لين 09 (أو `stills 03,05`).
- `node render.js sheet <مجلد> [1,2,3]` لقطة من كل مشهد للمراجعة.
- `node render.js clip <رقم اللقطة> <من ثانية> <المدة> out.mp4` فيديو صامت 1920x1080 / 30.
- `node cast.js` لوحة الشخصيات.
- التوقيت في `../01-philadelphia/video/timeline.js` (مؤقت حسب عدد الكلمات، يتبدل بتوقيت الصوت). اللقطات في `shots_a.js` (1-18) و`shots_b.js` (19-48) و`shots_c.js` (49-71).
- `scenes.js` الديكورات المشتركة، `people.js` الشخصيات، `hk3d.src.js` البحر والسفن والنار، `lib.js` و`sets2.js` من محرك أنس.
- لسه ما فيش: سكربت يرندر الحلقة كاملة ويركب الصوت.
