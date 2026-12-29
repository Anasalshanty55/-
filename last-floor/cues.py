# Sound cues keyed by script line, so they follow the real timing. Run after assemble.py: python3 cues.py
import json,re
s=open('tl.js').read();D=float(re.search(r'DUR=([\d.]+)',s)[1]);ST=json.loads(re.search(r'ST=(\[.*?\]),WO',s)[1])
dur=lambda n:((ST+[D])[n]-ST[n-1])
base=json.load(open('cues_hook.json'))
# line: (fraction of the shot, effect, gain) on visible hits only
H="""
12:.05 whoosh -9|13:.55 flutter -9|15:.35 pop -10|16:.02 boing -10|16:.4 swish -9|17:.04 pop -10|17:.37 pop -10|17:.7 pop -10|18:.66 thud -11
21:.05 swish -12|21:.1 clink -12|23:.05 whoosh -9|29:.4 thud -9|29:.72 click -7|30:.05 ding -9|30:.55 tap -8|30:.65 tap -8|31:.1 tick -7|31:.3 tick -7|31:.5 ding -9
32:.05 ding -10|33:.5 pop -10|34:.55 whoosh -8|35:.02 swish -9|39:.05 ding -11|39:.3 ding -11|39:.55 ding -11|40:.85 thud -10|43:.45 pop -9
44:.45 boom_soft -9|44:.8 thud -10|46:.55 pop -9|47:.1 whoosh -8|47:.7 thud -9|48:.1 flutter -8|48:.55 page -8|49:.55 ding -9|50:.05 cheer -15|52:.55 snore -14|54:.05 boom_soft -13
58:.05 ding -12|60:.05 gasp -12|60:.4 whoosh -10|64:.55 pop -11|66:.05 page -8|67:.05 pop -10|67:.35 scratch -13|68:.4 scrib -10|68:.7 boing -9|69:.05 flutter -8|69:.4 ding -10
70:.6 ding -9|71:.1 boing -11|72:.05 knock -9|75:.35 swish -11|75:.65 cheer -18|78:.4 ding -10|85:.05 click -9|85:.4 click -9|85:.75 cheer -17
89:.1 boom_soft -12|90:.05 thud -11|90:.75 heartbeat -13|93:.45 knock -8|95:.4 cheer -17|98:.6 thud -12|100:.1 step -12|100:.4 step -12|100:.7 step -12
101:.5 flutter -11|111:.1 sting -11|112:.3 pop -10|112:.55 gasp -13|112:.8 clink -12|114:.6 thud -8|116:.4 clink -13|118:.1 ding -9|122:.55 ding -11
123:.7 tick -12|125:.7 thud -8|126:.05 whoosh -7|126:.62 impact -2|129:.1 ding -10|130:.8 thud -7|131:.05 riser -12|131:.65 ding -9
143:.1 step -12|147:.15 step -13|151:.6 tick -16|152:.06 impact -2|153:.1 ding -10|154:.05 buzz -16|155:.55 rain_ -15|156:.85 ding -8|165:.58 whoosh -7|165:.81 impact -2
167:.1 flutter -8|175:.6 ding -10|176:.45 scratch -10|180:.55 ding -10|183:.35 click -6|183:.6 whoosh -10|184:.5 boing -10|184:.85 pop -10
186:.1 step -11|186:.45 step -11|189:.18 thud -7|191:.05 ding -10|193:.1 swish -12|197:.82 ding -9|199:.05 pop -10|199:.35 pop -10|199:.65 ding -10|200:.05 sting -12
"""
sfx=[c for c in base['sfx']]
for item in H.replace('\n','|').split('|'):
    if not item.strip():continue
    a,name,g=item.split();n,f=a.split(':');n=int(n);sfx.append([n,round(float(f)*dur(n),2),name,float(g)])
M=[(1,4,"myst"),(4,8,"fun"),(8,10,"sad"),(11,16,"myst"),(16,31,"fun"),(31,35,"myst"),(35,44,"warm"),(44,55,"fun"),(55,66,"warm"),(66,75,"fun"),(75,86,"myst"),
   (86,99,"sad"),(99,112,"myst"),(112,123,"fun"),(123,131,"fun"),(131,142,"sad"),(142,153,"sad"),(153,166,"myst"),(166,184,"myst"),(184,198,"warm"),(198,"end","fun")]
kind={"myst":(["Am","Dm"],92,.65),"fun":(["C","F"],114,.5),"warm":(["F","C","G"],90,.55),"sad":(["Am","F"],76,.55)}
json.dump({'sfx':sorted(sfx),'music':[[a,b,kind[k][0],kind[k][1],k,kind[k][2]] for a,b,k in M]},open('cues.json','w'))
print(len(sfx),'effects,',len(M),'music sections')
