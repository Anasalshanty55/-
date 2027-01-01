#!/usr/bin/env python3
# writes cues.json from the timeline: effects at fractions of a script line (so they follow the real voice), music per level
import json
tl=json.load(open('tl.json'));L=tl['lines'];D=tl['dur']
dur=lambda i:(L[i+1]['t'] if i+1<len(L) else D)-L[i]['t']
S=[]
def at(i,frac,name,g=-8,**o):S.append([i+1,round(dur(i)*frac,2),name,g,o])
def sec(i,s,name,g=-8,**o):S.append([i+1,s,name,g,o])
def steps(i,a=0,b=1,every=.2,g=-13):
    t=dur(i)*a
    while t<dur(i)*b:sec(i,round(t,2),'step',g);t+=every
for i in (0,1,2,3):steps(i)
steps(4,0,.7);at(4,.72,'heartbeat',-6,d=.9)
at(0,0,'riser',-10,d=.5);sec(0,.45,'impact',-7);at(1,.55,'heartbeat',-9,d=1.5);at(3,.55,'impact',-9);at(3,.7,'thud',-8)
at(5,0,'scratch',-8);at(5,.2,'tick',-9);at(5,.35,'tick',-9);at(5,.5,'snore',-12)
at(6,.05,'flutter',-10);at(6,.5,'flutter',-8);at(6,.8,'boing',-9);at(7,.05,'pop',-10);at(7,.6,'pop',-9);at(8,.1,'riser',-12,d=1.6);at(8,.45,'ding',-10)
at(9,.02,'gasp',-7);at(9,.08,'alarm',-18,d=1.2);at(9,.52,'whoosh',-9);at(9,.74,'sting',-9)
at(10,0,'boom_soft',-8)
for k in range(6):at(11,.08+k*.1,'scrib',-12)
at(12,.2,'click',-8);at(12,.35,'click',-9);at(13,.65,'whoosh',-12)
at(14,.75,'pop',-12);at(16,.05,'flutter',-9);steps(17,.45,.9,.34,-17);at(18,.28,'whoosh',-8);steps(18,.3,.95,.22);at(18,.97,'boom_soft',-8)
at(19,.2,'laugh',-12);steps(19,every=.27);steps(20,every=.27)
for i in (21,):at(i,0,'impact',-5);at(i,.08,'shat',-14);at(i,.25,'thud',-7)
at(23,.3,'whoosh',-14);at(25,.02,'sting',-9);at(26,0,'shat',-14);at(26,.25,'whoosh',-9);at(27,.53,'impact',-7);at(28,.62,'impact',-7);at(28,.66,'riser',-14,d=.7);at(29,.62,'thud',-6)
at(34,.3,'click',-7);at(32,.28,'click',-6);at(33,.64,'gasp',-8);at(35,.28,'whoosh',-13);at(35,.62,'tick',-8);at(35,.76,'thud',-9);at(37,.25,'scrib',-9);at(37,.5,'scrib',-9)
at(40,.3,'click',-9);at(41,.02,'impact',-6);at(41,.2,'bubbles',-9);at(42,.6,'boing',-12)
at(44,.62,'whoosh',-10);at(45,.02,'shat',-12);at(45,.05,'impact',-6);at(45,.7,'heartbeat',-8,d=1.5);at(46,.0,'heartbeat',-9,d=2.4)
at(47,.0,'sting',-9);at(47,.3,'click',-6);at(47,.38,'whoosh',-9);at(48,.1,'ding',-10);at(49,.72,'impact',-6);at(50,.4,'click',-11);at(51,.25,'impact',-7);at(51,.4,'buzz',-9,d=1.3)
at(52,0,'riser',-9,d=1.2);at(52,.15,'boom_soft',-6)
for i in (53,):steps(i,every=.17,g=-11);at(i,.6,'clink',-9)
for i in range(54,58):steps(i,every=.19,g=-13)
at(54,.25,'swish',-8);at(54,.55,'swish',-8);at(55,.55,'whoosh',-9);at(55,.8,'boing',-11);at(57,.75,'ding',-9)
at(58,.24,'impact',-6);at(58,.9,'thud',-6)
for k in range(3):at(59,.07+.31*k,'swish',-9);at(59,.11+.31*k,'impact',-7)
at(60,.38,'impact',-6);at(60,.6,'clink',-10);at(61,.35,'boom_soft',-9)
at(62,.05,'cricket',-16);at(63,.2,'cricket',-16);at(68,.62,'impact',-8);at(69,.6,'tap',-7);at(69,.75,'tap',-7);at(69,.9,'tap',-7);at(70,.1,'ding',-10)
at(72,.02,'riser',-10,d=1.5);at(72,.5,'boom_soft',-7);at(73,.1,'flutter',-10);at(74,.15,'flutter',-9);at(74,.2,'gasp',-7);at(75,.4,'heartbeat',-6,d=1.4);at(76,.02,'impact',-5);at(76,.1,'shat',-13)
for k in range(8):at(77,.1+.11*k,'thud',-11)
at(80,.1,'whoosh',-11);at(80,.9,'heartbeat',-9,d=.8);at(82,.05,'boom_soft',-5);at(82,.1,'shat',-13);at(82,.2,'bong',-12,d=2.5)
for k in range(3):at(85,.12+.3*k,'whoosh',-9);at(85,.2+.3*k,'pop',-10)
at(86,.2,'impact',-6);steps(86,.55,1,.19);at(87,.02,'cheer',-14)
for k in range(3):at(90,.05+.3*k,'boom_soft',-9);at(90,.08+.3*k,'whoosh',-12)
at(94,.05,'boom_soft',-6);at(94,.4,'thud',-7);at(96,.02,'whoosh',-8);at(96,.35,'boom_soft',-7);at(97,.45,'impact',-7)
at(98,.5,'riser',-12,d=2);at(100,.1,'boom_soft',-8)
for k in range(6):at(101,.12+.1*k,'scrib',-12)
at(103,.6,'shat',-18);at(103,.62,'boom_soft',-8);at(104,.15,'pop',-12);at(104,.35,'pop',-12);at(104,.55,'pop',-12)
at(106,.05,'scrib',-9);at(106,.5,'scrib',-8);at(106,.8,'shat',-16);at(109,.05,'whoosh',-14)
for k,s in enumerate((.1,.8,1.5)):sec(111,s,'pop',-8)
at(111,.45,'ding',-8);at(112,.05,'bong',-9,d=2.5)
lv={}
for i,l in enumerate(L):lv.setdefault(l['level'],i+1)
n=lambda k:lv[k]
M=[[n(0),6,['Dm','Am','Em','Am'],150,'myst',.7],[6,n(1),['Am','F'],90,'myst',.6],[n(1),11,['C','G','Am','F'],108,'fun',.6],[11,n(2),['Am','Dm','Em','Am'],100,'myst',.6],
 [n(2),n(3),['Am','F','Dm','Em'],96,'myst',.55],[n(3),n(4),['C','F','G','C'],112,'fun',.6],[n(4),n(5),['Dm','Am','F','Em'],100,'myst',.6],[n(5),n(6),['Am','Dm','Am','Em'],156,'fun',.65],
 [n(6),n(7),['F','C','Dm','Am'],72,'sad',.7],[n(7),81,['Am','Em','Dm','Em'],132,'myst',.65],[81,n(8),['F','C','G','C'],92,'warm',.75],[n(8),n(9),['Am','F','C','G'],84,'sad',.65],
 [n(9),n(10),['C','G','Am','F'],92,'warm',.75],[n(10),'end',['C','F','G','C'],116,'fun',.7]]
json.dump({'sfx':S,'music':M},open('cues.json','w'),ensure_ascii=False);print(len(S),'effects')
