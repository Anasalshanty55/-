# pre.sh from to : two stills per shot + sheet
set -e; grep -q . shots.js; bash syn.sh | grep -q "syntax ok" || { bash syn.sh; exit 1; }; rm -rf st; T=$(node -e "eval(require('fs').readFileSync('tl.js','utf8')+';const a=[];for(let i=$1-1;i<$2;i++){const d=(ST[i+1]??DUR)-ST[i];a.push((ST[i]+d*.3).toFixed(2),(ST[i]+d*.85).toFixed(2))}console.log(a.join(\",\"))')"); node r.js s st $T
ffmpeg -v error -y -i st/%03d.jpg -frames:v 1 -vf "scale=384:-1,drawtext=text='%{eif\:n/2+$1\:d}':x=6:y=4:fontsize=22:fontcolor=white:box=1:boxcolor=black,tile=6x$(( (($2-$1+1)*2+5)/6 )):padding=4" sheet.jpg
