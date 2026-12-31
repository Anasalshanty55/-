# film cues: approved hook cues kept, film shots timed from word times; shot number = index in ST, 1-based
import json
T=json.load(open('tl2.json'));K=T['keys'];ST=T['starts'];WO=T['WO'];base=json.load(open('cues.json'))
sfx=[c for c in base['sfx'] if c[0]<=13]
def add(k,at,name,db,o=None):
    i=K.index(str(k));d=(ST[i+1] if i+1<len(ST) else T['dur'])-ST[i]
    if at is None: t=0.0
    elif isinstance(at,str): t=WO[i][min(int(at[1:]),len(WO[i])-1)]   # 'wN' = word N
    else: t=at if at>=0 else d+at
    sfx.append([i+1,round(max(0,min(t,d-.05)),2),name,db]+([o] if o else []))
for i,k in enumerate(K[13:],13):
    if i%3==0: add(k,None,'swish',-15)
for k,at,n,db in [(14,'w0','whoosh',-14),(15,-.9,'riser',-15),(16,'w0','boing',-13),(17,'w3','tick',-10),(18,'w2','pop',-12),(20,0,'pop',-13),(21,0,'clink',-12),(23,'w2','knock',-12),
(25,'w3','swish',-13),(27,'w7','sting',-13),(29,'w2','click',-9),(30,'w3','riser',-14),(32,0,'ding',-13),(34,'w2','swish',-11),(36,'w3','clink',-12),(38,'w2','page',-10),(39,0,'ding',-14),(39,'w3','ding',-14),
(41,'w3','pop',-10),(43,'w4','cheer',-19),(44,'w6','sting',-13),(47,'w3','boing',-12),(47,'w6','thud',-10),(49,'w3','ding',-12),(50,'w4','cheer',-17),(57,'w3','pop',-12),(60,0,'riser',-16),(61,0,'laugh',-16),(64,'w2','pop',-12),(65,'w3','knock',-12),
(66,'w8','swish',-10),(67,0,'pop',-11),(67,'w2','pop',-11),(67,'w4','pop',-11),(67,'w6','pop',-11),(68,'w6','page',-8),(68,'w8','thud',-9),(69,'w3','flutter',-10),(69,'w9','ding',-13),(70,'w11','scrib',-12),(71,0,'boing',-12),(71,'w5','knock',-12),
(72,'w4','pop',-12),(75,'w4','cheer',-19),(78,'w5','ding',-12),(81,'w4','pop',-12),(82,'w2','pop',-12),(85,'w3','click',-10),(85,'w10','cheer',-17),(86,'w9','tick',-11),(86,'w10','tick',-11),(88,'w4','riser',-16),(89,'w3','ding',-14),(90,'w3','thud',-10),
(92,'w3','knock',-14),(93,'w1','knock',-10),(95,'w4','boing',-13),(95,'w6','cheer',-18),(98,'w8','click',-12),('1b',0,'page',-9),('1c',0,'pop',-12),('1c',0.55,'pop',-12),('1c',1.1,'pop',-12),('1d','w4','ding',-14),
(105,'w8','pop',-12),(107,'w1','scrib',-9),(108,'w5','sting',-12),(109,'w6','flutter',-11),(110,0.9,'thud',-9),(111,'w3','impact',-10),(112,'w8','boing',-13),(113,'w2','swish',-11),(114,'w5','impact',-8),(115,'w4','whoosh',-12),(116,'w3','clink',-13),(117,'w4','ding',-14),
(118,0.1,'ding',-12),(118,1.0,'ding',-12),(119,'w5','boing',-12),(119,'w10','laugh',-16),(121,'w5','ding',-13),(122,'w4','pop',-12),(123,'w5','pop',-12),(125,'w9','riser',-15),(126,'w6','impact',-8),(127,'w6','thud',-13),(129,'w3','swish',-11),(130,'w3','thud',-7),(131,0,'whoosh',-10),(131,'w8','ding',-12),(132,'w6','pop',-12),(134,'w3','boing',-13),
(139,'w4','clink',-13),(142,'w4','knock',-11),(144,0,'click',-12),(152,'w1','boom_soft',-12),(153,'w6','whoosh',-12),(154,0,'tick',-11),(154,0.5,'tick',-11),(154,1.0,'tick',-11),(155,'w5','whoosh',-15),(156,'w6','impact',-9),(158,'w4','riser',-16),
(164,'w5','ding',-13),(165,-2,'sting',-11),(167,'w2','whoosh',-12),(168,'w3','page',-12),(168,'w5','page',-12),(168,'w7','page',-12),('2a','w3','clink',-13),('2a',None,'riser',-18),('2a','w9','scrib',-14),('2c','w3','knock',-14),
(172,'w3','tick',-11),(173,'w5','pop',-11),(175,'w2','ding',-12),(176,0,'scrib',-11),(178,'w7','scrib',-12),(180,'w1','ding',-13),('3a',0,'scrib',-13),(181,'w10','thud',-13),(183,0.85,'click',-7),(183,'w8','swish',-12),(184,0,'ding',-12),(184,'w5','swish',-12),
(186,0,'whoosh',-13),(187,0,'clink',-12),(188,'w5','swish',-12),(189,0.5,'impact',-7),(189,'w7','pop',-11),(191,0,'ding',-10),(192,'w3','boing',-14),(192,'w6','laugh',-17),(193,'w1','pop',-12),(194,'w6','ding',-14),('4b','w7','ding',-14),(195,'w9','clink',-12),
(197,'w3','boom_soft',-12),(198,'w1','pop',-12),(199,'w1','pop',-9),(199,'w2','click',-8),(199,'w4','ding',-8),(200,0,'sting',-12)]:
    add(k,at,n,db)
mus=[[1,4,["Am","F"],84,"myst",0.9],[4,9,["C","G","Am","F"],112,"fun",0.9],[9,12,["Am","F"],70,"sad",0.8]]
n=lambda k:K.index(str(k))+1
levels=[(12,"myst",["Am","F","Dm","Em"],76),(20,"warm",["C","Am","F","G"],80),(30,"myst",["Am","F","Dm","Em"],80),(35,"fun",["C","G","Am","F"],108),(54,"sad",["Am","F"],68),(57,"fun",["C","F","G","C"],112),(61,"sad",["Am","F","Dm","Em"],70),(64,"fun",["C","G","Am","F"],104),
(73,"sad",["Am","Em"],68),(74,"warm",["C","G","Am","F"],80),(83,"sad",["Am","F"],64),(85,"fun",["C","F","G","C"],108),(87,"myst",["Am","F"],60),(93,"warm",["C","Am","F","G"],78),(96,"sad",["Am","F"],66),('1a',"myst",["Am","F","Dm","Em"],84),(105,"fun",["C","G","Am","F"],104),(107,"myst",["Dm","Am"],76),(110,"fun",["C","G","Am","F"],112),
(115,"warm",["C","Am","F","G"],84),(123,"fun",["C","G","Am","F"],108),(127,"sad",["Am","F"],64),(131,"warm",["C","Am","F","G"],80),(135,"sad",["Am","F","Dm","Em"],66),(146,"warm",["C","G","Am","F"],72),(152,"sad",["Am","Em"],60),(153,"myst",["Am","F","Dm","Em"],96),(159,"sad",["Am","F","Dm","Em"],62),(165,"myst",["Am","F"],72),(175,"sad",["Am","F","Dm","Em"],66),
(184,"warm",["F","C","G","Am"],76),(187,"fun",["C","G","Am","F"],108),(191,"warm",["C","Am","F","G"],84),(194,"warm",["F","C","G","Am"],70),(198,"warm",["C","G","Am","F"],76)]
for j,(k,kind,ch,bpm) in enumerate(levels):
    a=12 if j==0 else n(k); b=n(levels[j+1][0]) if j+1<len(levels) else "end"
    mus.append([a,b,ch,bpm,kind,0.9])
assert all(m[1]=="end" or m[0]<m[1] for m in mus),mus
json.dump({"sfx":sfx,"music":mus},open('cues2.json','w'));print(len(sfx),len(mus))
