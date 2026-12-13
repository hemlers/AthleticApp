/* Übungen, Skizzen und Einheiten – unverändert aus dem Artefakt übernommen */
function L(a,b,c){return '<line x1="'+a[0]+'" y1="'+a[1]+'" x2="'+b[0]+'" y2="'+b[1]+'" stroke="'+c+'" stroke-width="5" stroke-linecap="round"/>';}
function fig(p){
  var B='var(--fig-back)',F='var(--fig-front)',s='';
  if(p.elbB) s+=L(p.neck,p.elbB,B)+L(p.elbB,p.handB,B);
  s+=L(p.hip,p.kneeB,B)+L(p.kneeB,p.footB,B); if(p.toeB) s+=L(p.footB,p.toeB,B);
  s+=L(p.neck,p.hip,F);
  s+=L(p.hip,p.kneeF,F)+L(p.kneeF,p.footF,F); if(p.toeF) s+=L(p.footF,p.toeF,F);
  if(p.elbF) s+=L(p.neck,p.elbF,F)+L(p.elbF,p.handF,F);
  s+='<circle cx="'+p.head[0]+'" cy="'+p.head[1]+'" r="7.5" fill="'+F+'"/>';
  return s;
}
function svg(inner,vb){return '<svg viewBox="'+(vb||'0 0 300 125')+'" role="img" aria-hidden="true">'+inner+'</svg>';}
var G='<line x1="0" y1="104" x2="300" y2="104" stroke="var(--line)" stroke-width="3"/>';
function T(x,y,t){return '<text x="'+x+'" y="'+y+'" text-anchor="middle">'+t+'</text>';}
var RED='var(--accent)';
function DB(x,y){return '<line x1="'+(x-8)+'" y1="'+y+'" x2="'+(x+8)+'" y2="'+y+'" stroke="var(--ink)" stroke-width="3"/><rect x="'+(x-12)+'" y="'+(y-6)+'" width="6" height="12" rx="1.5" fill="'+RED+'"/><rect x="'+(x+6)+'" y="'+(y-6)+'" width="6" height="12" rx="1.5" fill="'+RED+'"/>';}

function dash(a,b){return '<line x1="'+a[0]+'" y1="'+a[1]+'" x2="'+b[0]+'" y2="'+b[1]+'" stroke="'+RED+'" stroke-width="1.5" stroke-dasharray="4 4"/>';}
var SK={

 wall: svg(G+'<line x1="190" y1="4" x2="190" y2="104" stroke="var(--muted)" stroke-width="6"/>'+
   fig({head:[168,28],neck:[162,37],hip:[128,66],kneeB:[106,85],footB:[86,102],toeB:[96,103],kneeF:[150,72],footF:[138,92],toeF:[148,89],elbF:[176,44],handF:[189,36],elbB:[174,47],handB:[189,41]})+
   '<line x1="80" y1="108" x2="172" y2="22" stroke="'+RED+'" stroke-width="1.5" stroke-dasharray="4 4"/>'+T(60,120,'gerade Linie')+T(240,60,'Knie hoch,')+T(240,74,'Fuß angezogen')),
 starts: svg(G+
   fig({head:[44,16],neck:[44,26],hip:[44,58],kneeF:[45,80],footF:[44,101],toeF:[55,102],kneeB:[43,80],footB:[42,101],toeB:[53,102],elbF:[46,42],handF:[47,58],elbB:[42,42],handB:[41,58]})+
   fig({head:[152,24],neck:[146,33],hip:[128,62],kneeF:[120,83],footF:[113,99],toeF:[123,102],kneeB:[120,83],footB:[113,99],toeB:[123,102],elbF:[150,48],handF:[154,60],elbB:[144,48],handB:[146,60]})+
   fig({head:[268,30],neck:[261,39],hip:[238,64],kneeB:[223,84],footB:[210,102],toeB:[218,103],kneeF:[258,72],footF:[248,92],toeF:[257,89],elbF:[272,52],handF:[281,40],elbB:[247,50],handB:[236,62]})+
   T(44,120,'1 stehen')+T(135,120,'2 nach vorn fallen')+T(245,120,'3 kräftig abdrücken')),
 stairs: svg('<polyline fill="none" stroke="var(--muted)" stroke-width="4" points="20,112 62,112 62,102 84,102 84,92 106,92 106,82 128,82 128,72 150,72 150,62 172,62 172,52 194,52 194,42 216,42 216,32 290,32"/>'+
   fig({head:[168,14],neck:[161,23],hip:[141,48],kneeB:[129,66],footB:[118,82],toeB:[126,82],kneeF:[160,44],footF:[150,60],toeF:[158,58],elbF:[174,32],handF:[180,19],elbB:[150,32],handB:[140,44]})+
   T(60,40,'Vorlage')+T(60,54,'jede Stufe')),
 split: svg(G+
   fig({head:[82,16],neck:[82,26],hip:[84,56],kneeF:[64,78],footF:[62,101],toeF:[48,102],kneeB:[100,80],footB:[115,94],toeB:[111,103],elbF:[70,42],handF:[80,54],elbB:[95,42],handB:[88,54]})+
   fig({head:[204,36],neck:[204,46],hip:[206,76],kneeF:[183,76],footF:[184,101],toeF:[170,102],kneeB:[218,97],footB:[242,94],toeB:[239,103],elbF:[192,62],handF:[202,74],elbB:[216,62],handB:[208,74]})+
   '<path d="M140 40 v34 m-6 -8 l6 8 l6 -8" stroke="'+RED+'" stroke-width="2" fill="none"/>'+T(84,120,'oben')+T(206,120,'unten: hinteres Knie fast am Boden')+T(140,32,'3 s')),
 bridge: svg(G+
   fig({head:[42,95],neck:[56,99],hip:[112,74],kneeB:[136,50],footB:[148,102],toeB:[158,102],kneeF:[150,68],footF:[188,62],toeF:[191,52],elbF:[74,102],handF:[96,102]})+
   '<line x1="56" y1="99" x2="136" y2="50" stroke="'+RED+'" stroke-width="1.5" stroke-dasharray="4 4"/>'+T(230,30,'Schulter, Hüfte, Knie')+T(230,44,'eine Linie')+T(150,120,'über die Ferse drücken')),
 calf: svg('<rect x="68" y="84" width="80" height="20" fill="var(--line)"/><rect x="194" y="84" width="80" height="20" fill="var(--line)"/>'+
   '<line x1="30" y1="0" x2="30" y2="104" stroke="var(--muted)" stroke-width="5"/><line x1="160" y1="0" x2="160" y2="104" stroke="var(--muted)" stroke-width="5"/>'+
   '<line x1="0" y1="104" x2="300" y2="104" stroke="var(--line)" stroke-width="3"/>'+
   fig({head:[62,10],neck:[62,20],hip:[62,48],kneeF:[63,68],footF:[64,93],toeF:[84,85],kneeB:[63,68],footB:[64,93],elbB:[46,32],handB:[31,26]})+
   fig({head:[194,0],neck:[194,10],hip:[194,38],kneeF:[195,57],footF:[198,74],toeF:[212,84],kneeB:[195,57],footB:[198,74],elbB:[178,22],handB:[161,16]})+
   T(90,120,'Ferse tief')+T(225,120,'ganz hoch, 2 s halten'),'0 -10 300 135'),
 skip: svg(G+
   fig({head:[62,14],neck:[62,24],hip:[62,56],kneeB:[63,80],footB:[63,100],toeB:[73,102],kneeF:[68,80],footF:[67,95],toeF:[76,100],elbF:[55,40],handF:[60,50],elbB:[69,40],handB:[73,50]})+
   fig({head:[190,14],neck:[190,24],hip:[189,56],kneeB:[190,79],footB:[192,99],toeB:[202,102],kneeF:[213,58],footF:[210,81],toeF:[220,78],elbB:[202,36],handB:[210,26],elbF:[180,40],handF:[174,52]})+
   T(64,120,'Dribbling')+T(200,120,'A-Skip: Knie hoch')+T(255,50,'Fuß unter')+T(255,64,'die Hüfte')),
 pogo: svg(G+
   fig({head:[90,18],neck:[90,28],hip:[90,60],kneeF:[91,81],footF:[91,100],toeF:[101,102],kneeB:[89,81],footB:[89,100],toeB:[99,102],elbF:[84,44],handF:[92,52],elbB:[96,44],handB:[102,52]})+
   fig({head:[210,6],neck:[210,16],hip:[210,48],kneeF:[211,69],footF:[211,88],toeF:[221,88],kneeB:[209,69],footB:[209,88],toeB:[219,88],elbF:[204,32],handF:[212,40],elbB:[216,32],handB:[222,40]})+
   '<path d="M150 90 v-40 m-6 8 l6 -8 l6 8 M160 50 v40 m-6 -8 l6 8 l6 -8" stroke="'+RED+'" stroke-width="2" fill="none"/>'+
   T(90,120,'kurzer, leiser Kontakt')+T(212,120,'Fußspitze bleibt oben')),
 fly: svg(G+'<line x1="20" y1="110" x2="120" y2="110" stroke="var(--muted)" stroke-width="4"/><line x1="120" y1="110" x2="290" y2="110" stroke="'+RED+'" stroke-width="4"/>'+
   '<line x1="120" y1="96" x2="120" y2="116" stroke="var(--ink)" stroke-width="2"/><line x1="290" y1="96" x2="290" y2="116" stroke="var(--ink)" stroke-width="2"/>'+
   fig({head:[202,14],neck:[200,24],hip:[197,56],kneeB:[199,80],footB:[200,101],toeB:[210,102],kneeF:[222,62],footF:[216,84],toeF:[226,81],elbB:[212,36],handB:[220,24],elbF:[188,40],handF:[182,54]})+
   '<text x="70" y="96" text-anchor="middle">Anlauf: steigern</text><text x="70" y="60" text-anchor="middle">aufrecht, locker</text>'+T(255,30,'Vollgas-Zone')),
 land: svg(G+
   fig({head:[82,10],neck:[81,20],hip:[78,50],kneeF:[90,62],footF:[84,80],toeF:[93,78],kneeB:[86,66],footB:[78,84],toeB:[87,83],elbF:[90,30],handF:[98,22],elbB:[86,32],handB:[94,26]})+
   '<path d="M110 40 Q150 10 182 56" stroke="'+RED+'" stroke-width="2" fill="none" stroke-dasharray="5 4"/>'+
   fig({head:[212,32],neck:[209,42],hip:[194,68],kneeF:[212,80],footF:[208,101],toeF:[219,102],kneeB:[180,84],footB:[168,92],toeB:[166,100],elbF:[222,52],handF:[234,48],elbB:[218,56],handB:[230,58]})+
   T(84,120,'abspringen')+T(206,120,'leise landen, 3 s halten')),
 stepdown: svg(G+'<rect x="110" y="78" width="110" height="26" fill="var(--line)"/>'+
   fig({head:[196,12],neck:[193,22],hip:[180,52],kneeF:[203,64],footF:[198,77],toeF:[209,78],kneeB:[214,76],footB:[236,98],toeB:[245,101],elbF:[214,32],handF:[230,30],elbB:[212,36],handB:[228,36]})+
   T(80,40,'Knie über dem Fuß')+T(80,56,'Becken gerade')+T(248,120,'Ferse tippt nur')),
 rdl: svg(G+
   fig({head:[184,50],neck:[172,54],hip:[130,58],kneeF:[133,80],footF:[131,101],toeF:[141,102],kneeB:[104,58],footB:[78,58],toeB:[76,68],elbF:[172,70],handF:[173,84],elbB:[168,70],handB:[168,84]})+
   dash([70,58],[190,50])+T(130,20,'Kopf bis Ferse: eine Linie')+T(130,120,'Standbein leicht gebeugt')),
 pushup: svg(G+
   fig({head:[58,58],neck:[72,66],hip:[150,76],kneeF:[190,86],footF:[228,97],toeF:[232,103],kneeB:[190,86],footB:[228,97],toeB:[232,103],elbF:[71,84],handF:[70,102],elbB:[75,84],handB:[76,102]})+
   dash([72,66],[228,97])+'<path d="M100 30 v30 m-6 -8 l6 8 l6 -8" stroke="'+RED+'" stroke-width="2" fill="none"/>'+T(160,40,'Körper wie ein Brett')+T(70,120,'Hände unter den Schultern')),
 side: svg(G+
   fig({head:[50,62],neck:[62,72],hip:[140,86],kneeF:[188,95],footF:[236,101],kneeB:[188,80],footB:[236,70],elbF:[62,102],handF:[86,102],elbB:[62,52],handB:[62,34]})+
   dash([62,72],[236,101])+T(170,40,'Hüfte bleibt oben')+T(160,120,'Ellbogen unter der Schulter')),
 bear: svg(G+
   fig({head:[68,66],neck:[82,72],hip:[150,70],kneeF:[152,96],footF:[178,97],toeF:[172,103],kneeB:[156,96],footB:[182,97],toeB:[176,103],elbF:[81,88],handF:[80,102],elbB:[90,84],handB:[78,74]})+
   '<line x1="82" y1="64" x2="150" y2="62" stroke="'+RED+'" stroke-width="1.5" stroke-dasharray="4 4"/>'+T(120,40,'Rücken flach wie ein Tisch')+T(160,120,'Knie knapp über dem Boden')),
 row: svg(G+'<line x1="272" y1="10" x2="272" y2="104" stroke="var(--muted)" stroke-width="6"/><line x1="272" y1="44" x2="146" y2="46" stroke="'+RED+'" stroke-width="2.5"/>'+
   fig({head:[140,14],neck:[139,24],hip:[134,56],kneeF:[141,79],footF:[136,101],toeF:[147,102],kneeB:[137,79],footB:[130,101],toeB:[141,102],elbF:[120,42],handF:[144,46],elbB:[118,40],handB:[142,44]})+
   T(70,40,'Schulterblätter')+T(70,54,'zusammen')+T(205,30,'Band')),
 pallof: svg(G+'<line x1="30" y1="10" x2="30" y2="104" stroke="var(--muted)" stroke-width="6"/><line x1="30" y1="42" x2="150" y2="46" stroke="'+RED+'" stroke-width="2.5"/>'+
   fig({head:[150,14],neck:[150,24],hip:[150,56],kneeF:[160,80],footF:[166,101],toeF:[172,102],kneeB:[140,80],footB:[134,101],toeB:[128,102],elbF:[160,36],handF:[151,46],elbB:[140,36],handB:[149,46]})+
   T(230,40,'Band zieht zur Seite –')+T(230,54,'du drehst nicht mit')+T(150,120,'von vorne gesehen')),
 split_kh: svg(G+'<rect x="196" y="80" width="70" height="24" fill="var(--line)"/>'+
   fig({head:[145,31],neck:[146,40],hip:[150,70],kneeF:[123,74],footF:[118,101],toeF:[107,102],kneeB:[164,97],footB:[204,79],toeB:[214,81],elbF:[143,56],handF:[142,72],elbB:[149,56],handB:[148,72]})+
   DB(145,74)+'<path d="M100 36 v28 m-6 -8 l6 8 l6 -8" stroke="'+RED+'" stroke-width="2" fill="none"/>'+T(100,28,'3 s')+
   T(232,56,'hinterer Fuß')+T(232,70,'auf der Stufe')+T(146,120,'Hanteln hängen ruhig neben dem Körper')),
 bridge_kh: svg(G+'<rect x="10" y="72" width="62" height="32" fill="var(--line)"/>'+
   fig({head:[48,64],neck:[64,71],hip:[130,68],kneeF:[172,64],footF:[178,101],toeF:[188,102],kneeB:[170,60],footB:[208,54],elbF:[96,64],handF:[124,60],elbB:[98,60],handB:[126,58]})+
   DB(128,60)+dash([64,71],[172,64])+T(60,120,'Schultern auf der Stufe')+T(128,40,'Hantel auf der Hüfte')+T(240,96,'Knie etwa 90°')),
 calf_kh: svg('<rect x="68" y="84" width="80" height="20" fill="var(--line)"/><rect x="194" y="84" width="80" height="20" fill="var(--line)"/>'+
   '<line x1="30" y1="0" x2="30" y2="104" stroke="var(--muted)" stroke-width="5"/><line x1="160" y1="0" x2="160" y2="104" stroke="var(--muted)" stroke-width="5"/>'+
   '<line x1="0" y1="104" x2="300" y2="104" stroke="var(--line)" stroke-width="3"/>'+
   fig({head:[62,10],neck:[62,20],hip:[62,48],kneeF:[63,68],footF:[64,93],toeF:[84,85],kneeB:[56,66],footB:[46,78],elbB:[46,32],handB:[31,26],elbF:[66,34],handF:[68,48]})+DB(68,50)+
   fig({head:[194,0],neck:[194,10],hip:[194,38],kneeF:[195,57],footF:[198,74],toeF:[212,84],kneeB:[188,56],footB:[178,68],elbB:[178,22],handB:[161,16],elbF:[198,24],handF:[200,38]})+DB(200,40)+
   T(90,120,'Ferse tief')+T(225,120,'ganz hoch, 2 s halten'),'0 -10 300 135'),
 stepdown_kh: svg(G+'<rect x="110" y="62" width="100" height="42" fill="var(--line)"/><line x1="110" y1="83" x2="210" y2="83" stroke="var(--bg)" stroke-width="2"/>'+
   fig({head:[192,-5],neck:[190,4],hip:[180,34],kneeF:[204,46],footF:[196,61],toeF:[206,62],kneeB:[214,62],footB:[232,100],toeB:[240,103],elbF:[192,20],handF:[194,36],elbB:[188,20],handB:[190,36]})+
   DB(193,38)+T(140,78,'2. Stufe')+T(70,30,'Knie über dem Fuß')+T(70,46,'Hanteln hängen ruhig')+T(250,120,'Ferse tippt nur'),'0 -16 300 141'),
 rdl_kh: svg(G+
   fig({head:[184,50],neck:[172,54],hip:[130,58],kneeF:[133,80],footF:[131,101],toeF:[141,102],kneeB:[104,58],footB:[78,58],toeB:[76,68],elbF:[160,70],handF:[150,84],elbB:[156,70],handB:[146,84]})+
   DB(149,87)+dash([70,58],[190,50])+T(130,20,'Kopf bis Ferse: eine Linie')+T(220,90,'Hantel nah am Bein')+T(130,120,'Hantel in der Hand gegenüber dem Standbein')),
 pushup_band: svg(G+
   fig({head:[58,58],neck:[72,66],hip:[150,76],kneeF:[190,86],footF:[228,97],toeF:[232,103],kneeB:[190,86],footB:[228,97],toeB:[232,103],elbF:[71,84],handF:[70,102],elbB:[75,84],handB:[76,102]})+
   '<path d="M70 101 C 66 60, 98 50, 124 64" stroke="'+RED+'" stroke-width="3" fill="none"/>'+
   T(180,40,'Band über den oberen Rücken')+T(70,120,'Enden unter den Händen'))
};

function calfSK(db){
  var w='<line x1="0" y1="104" x2="300" y2="104" stroke="var(--line)" stroke-width="3"/>';
  // Rahmen A: Ferse tief
  w+='<rect x="50" y="78" width="95" height="26" fill="var(--line)"/><line x1="18" y1="-14" x2="18" y2="104" stroke="var(--muted)" stroke-width="5"/>';
  w+='<line x1="24" y1="78" x2="50" y2="78" stroke="'+RED+'" stroke-width="1.5" stroke-dasharray="3 3"/>';
  w+=fig({head:[52,-6],neck:[52,4],hip:[52,36],kneeF:[53,60],footF:[53,84],kneeB:[60,60],footB:[44,68],elbB:[36,16],handB:[19,10],elbF:[56,20],handF:[58,36]});
  w+='<line x1="44" y1="88" x2="74" y2="78" stroke="var(--fig-front)" stroke-width="5" stroke-linecap="round"/>'; if(db) w+=DB(58,38);
  // Rahmen B: ganz hoch
  w+='<rect x="200" y="78" width="95" height="26" fill="var(--line)"/><line x1="168" y1="-14" x2="168" y2="104" stroke="var(--muted)" stroke-width="5"/>';
  w+='<line x1="174" y1="78" x2="200" y2="78" stroke="'+RED+'" stroke-width="1.5" stroke-dasharray="3 3"/>';
  w+=fig({head:[204,-14],neck:[204,-4],hip:[204,28],kneeF:[205,51],footF:[205,66],kneeB:[212,50],footB:[196,60],elbB:[188,6],handB:[169,0],elbF:[208,12],handF:[210,28]});
  w+='<line x1="198" y1="62" x2="222" y2="78" stroke="var(--fig-front)" stroke-width="5" stroke-linecap="round"/>'; if(db) w+=DB(210,30);
  w+='<path d="M150 70 v-40 m-6 8 l6 -8 l6 8" stroke="'+RED+'" stroke-width="2" fill="none"/>';
  w+=T(80,120,'Ferse unter die Stufenkante')+T(235,120,'ganz hoch auf den Ballen');
  return svg(w,'0 -24 300 149');
}
SK.calf=calfSK(false); SK.calf_kh=calfSK(true);
SK.stepdown_kh=svg(G+'<rect x="40" y="82" width="190" height="22" fill="var(--line)"/><rect x="120" y="60" width="110" height="22" fill="var(--line)"/>'+
  '<line x1="40" y1="82" x2="120" y2="82" stroke="var(--muted)" stroke-width="2"/><line x1="120" y1="60" x2="230" y2="60" stroke="var(--muted)" stroke-width="2"/><line x1="120" y1="60" x2="120" y2="82" stroke="var(--muted)" stroke-width="2"/>'+
  fig({head:[152,-8],neck:[150,2],hip:[160,32],kneeF:[136,44],footF:[146,59],toeF:[134,60],kneeB:[146,64],footB:[132,100],toeB:[122,103],elbF:[148,18],handF:[146,34],elbB:[152,18],handB:[150,34]})+
  DB(148,36)+T(72,98,'1. Stufe')+T(205,76,'2. Stufe')+T(250,20,'Knie über dem Fuß')+T(250,36,'Becken gerade')+T(150,120,'Ferse tippt neben der Treppe auf den Boden'),'0 -16 300 141');
SK.pallof=svg('<circle cx="34" cy="62" r="9" fill="var(--muted)"/>'+T(34,90,'Anker')+
  '<line x1="34" y1="62" x2="150" y2="104" stroke="'+RED+'" stroke-width="2.5"/>'+
  '<line x1="120" y1="62" x2="180" y2="62" stroke="var(--fig-front)" stroke-width="6" stroke-linecap="round"/>'+
  '<line x1="130" y1="62" x2="150" y2="104" stroke="var(--fig-front)" stroke-width="5" stroke-linecap="round"/><line x1="170" y1="62" x2="150" y2="104" stroke="var(--fig-front)" stroke-width="5" stroke-linecap="round"/>'+
  '<circle cx="150" cy="58" r="11" fill="var(--fig-front)"/><circle cx="150" cy="104" r="4" fill="'+RED+'"/>'+
  '<line x1="104" y1="62" x2="196" y2="62" stroke="var(--muted)" stroke-width="1.5" stroke-dasharray="4 4"/>'+
  '<path d="M118 96 h-26 m8 -6 l-8 6 l8 6" stroke="var(--muted)" stroke-width="2" fill="none"/>'+
  T(240,50,'Schultern bleiben')+T(240,64,'gerade')+T(240,100,'Arme gerade vor')+T(240,114,'der Brust')+T(150,20,'von oben gesehen'),'0 0 300 125');
SK.pallof_s3=svg(G+'<line x1="196" y1="47" x2="232" y2="74" stroke="'+RED+'" stroke-width="2.5"/><circle cx="236" cy="77" r="6" fill="var(--muted)"/>'+
  fig({head:[146,22],neck:[146,32],hip:[146,66],kneeF:[178,68],footF:[180,101],toeF:[190,102],kneeB:[146,100],footB:[118,101],toeB:[110,102],elbF:[166,42],handF:[192,46],elbB:[164,44],handB:[190,48]})+
  T(250,98,'Anker seitlich')+T(70,40,'Oberkörper aufrecht')+T(150,120,'Halbkniestand: Knie auf der Ankerseite unten'));
SK.pallof_s4=svg(G+'<line x1="196" y1="45" x2="232" y2="74" stroke="'+RED+'" stroke-width="2.5"/><circle cx="236" cy="77" r="6" fill="var(--muted)"/>'+
  fig({head:[146,14],neck:[146,24],hip:[144,58],kneeF:[176,74],footF:[180,101],toeF:[190,102],kneeB:[124,84],footB:[106,96],toeB:[114,103],elbF:[166,36],handF:[192,42],elbB:[164,38],handB:[190,44]})+
  T(250,98,'Anker seitlich')+T(70,40,'vorne 2 s halten')+T(150,120,'Ausfallschritt-Stand, Becken gerade'));
SK.row_s4=svg(G+'<line x1="272" y1="10" x2="272" y2="104" stroke="var(--muted)" stroke-width="6"/><line x1="272" y1="44" x2="148" y2="52" stroke="'+RED+'" stroke-width="2.5"/>'+
  fig({head:[150,20],neck:[148,30],hip:[140,62],kneeF:[170,78],footF:[176,101],toeF:[186,102],kneeB:[124,84],footB:[104,96],toeB:[112,103],elbF:[124,48],handF:[148,52],elbB:[136,46],handB:[142,60]})+
  T(50,24,'ein Arm zieht')+T(50,38,'Schultern gerade')+T(150,120,'Ausfallschritt: Fuß der Gegenseite vorne'));
SK.nordic=svg(G+'<rect x="14" y="62" width="82" height="24" rx="4" fill="var(--line)"/><rect x="18" y="86" width="6" height="18" fill="var(--line)"/><rect x="86" y="86" width="6" height="18" fill="var(--line)"/>'+T(55,56,'Sofa')+
  '<rect x="104" y="98" width="34" height="6" rx="2" fill="var(--muted)"/>'+
  fig({head:[177,22],neck:[170,30],hip:[140,72],kneeF:[121,99],footF:[80,98],toeF:[72,94],kneeB:[119,99],footB:[78,98],toeB:[70,94],elbF:[182,46],handF:[194,56],elbB:[180,48],handB:[192,58]})+
  dash([121,99],[180,18])+'<path d="M196 24 Q 236 44 246 92 m-8 -8 l8 8 l4 -10" stroke="'+RED+'" stroke-width="2" fill="none"/>'+
  T(252,30,'4 s langsam')+T(252,44,'nach vorne')+T(150,120,'Füße fest verankert, Kissen unter den Knien'));
SK.copenhagen=svg(G+'<rect x="196" y="70" width="80" height="34" fill="var(--line)"/>'+
  fig({head:[48,62],neck:[62,70],hip:[140,74],kneeF:[212,70],footF:[250,70],kneeB:[180,88],footB:[208,96],elbF:[62,102],handF:[86,102],elbB:[62,52],handB:[62,34]})+
  dash([62,70],[212,70])+T(226,60,'Knie auf der Stufe')+T(130,40,'Hüfte bleibt oben')+T(150,120,'unteres Bein in der Luft'));
SK.copenhagen_s3=svg(G+'<rect x="226" y="70" width="60" height="34" fill="var(--line)"/>'+
  fig({head:[40,62],neck:[54,70],hip:[136,74],kneeF:[196,72],footF:[250,70],kneeB:[176,88],footB:[214,96],elbF:[54,102],handF:[78,102],elbB:[54,52],handB:[54,34]})+
  dash([54,70],[250,70])+T(250,62,'Fuß auf der Stufe')+T(130,40,'langer Hebel: viel schwerer')+T(150,120,'Knie und Hüfte bleiben gestreckt'));

SK.jump2=svg(G+
  fig({head:[60,38],neck:[54,47],hip:[34,70],kneeF:[54,80],footF:[46,101],toeF:[56,102],kneeB:[52,82],footB:[44,101],toeB:[54,102],elbF:[40,58],handF:[26,66],elbB:[42,60],handB:[28,68]})+
  fig({head:[168,18],neck:[162,27],hip:[140,52],kneeF:[128,68],footF:[114,82],toeF:[118,90],kneeB:[126,70],footB:[112,84],toeB:[116,92],elbF:[176,18],handF:[186,8],elbB:[174,20],handB:[184,10]})+
  fig({head:[262,40],neck:[257,50],hip:[238,72],kneeF:[258,82],footF:[252,101],toeF:[262,102],kneeB:[256,84],footB:[250,101],toeB:[260,102],elbF:[268,58],handF:[280,54],elbB:[266,60],handB:[278,56]})+
  '<path d="M70 40 Q 150 -20 232 50" stroke="'+RED+'" stroke-width="2" fill="none" stroke-dasharray="5 4"/>'+
  T(46,120,'kurz ausholen')+T(150,120,'explodieren')+T(256,120,'stabil landen'));
SK.jump1=SK.land;
SK.pushx=svg(G+
  fig({head:[60,46],neck:[74,54],hip:[150,72],kneeF:[190,84],footF:[228,97],toeF:[232,103],kneeB:[190,84],footB:[228,97],toeB:[232,103],elbF:[78,70],handF:[80,86],elbB:[82,70],handB:[84,86]})+
  '<path d="M66 96 h30 M70 102 h22" stroke="'+RED+'" stroke-width="2"/>'+'<path d="M100 40 v-22 m-6 6 l6 -6 l6 6" stroke="'+RED+'" stroke-width="2" fill="none"/>'+
  T(190,30,'explosiv abdrücken')+T(80,120,'Hände lösen sich vom Boden'));
SK.row=svg(G+'<line x1="186" y1="40" x2="250" y2="40" stroke="var(--muted)" stroke-width="5"/><line x1="200" y1="40" x2="200" y2="104" stroke="var(--muted)" stroke-width="4"/><line x1="244" y1="40" x2="244" y2="104" stroke="var(--muted)" stroke-width="4"/>'+
  fig({head:[136,40],neck:[146,47],hip:[176,76],kneeF:[190,89],footF:[206,101],toeF:[214,96],kneeB:[190,89],footB:[206,101],toeB:[214,96],elbF:[166,46],handF:[188,40],elbB:[168,48],handB:[188,42]})+
  dash([136,40],[206,101])+T(80,30,'Körper gerade wie ein Brett')+T(80,60,'Brust zum Geländer ziehen')+T(150,120,'je flacher der Körper, desto schwerer'));
delete SK.row_s4;
SK.rollout=svg(G+'<rect x="34" y="98" width="34" height="6" rx="2" fill="'+RED+'"/>'+
  fig({head:[92,78],neck:[104,82],hip:[170,88],kneeF:[208,101],footF:[244,101],toeF:[250,101],kneeB:[208,101],footB:[244,101],toeB:[250,101],elbF:[78,90],handF:[52,98],elbB:[80,92],handB:[54,99]})+
  dash([104,82],[208,101])+'<path d="M50 50 h70 m-8 -6 l8 6 l-8 6 M50 50 m8 -6 l-8 6 l8 6" stroke="var(--muted)" stroke-width="2" fill="none"/>'+
  T(150,30,'Hände auf dem Handtuch rausschieben')+T(150,120,'Bauch fest, kein Hohlkreuz'));

function skFor(id,tag,n){return (n&&SK[id+'_s'+n])||(tag&&SK[id+'_'+tag])||SK[id];}

var EX={

 wall:{name:'Wand-Drill',typ:'Technik – unterstützend',
  ziel:'Du lernst die Körperposition für die ersten Schritte: schräg nach vorne, Knie hoch, Fuß unter der Hüfte. Allein macht dich der Drill nicht schneller. Er bereitet die Antritte vor.',
  start:'Stell dich gut einen Schritt vor eine stabile Wand. Hände schulterhoch an die Wand, Arme lang. Lehn dich nach vorne, bis dein Körper von Kopf bis Ferse eine schräge Linie bildet (etwa 45°). Du stehst auf den Fußballen.',
  ablauf:['Ein Knie nach vorne-oben ziehen, bis der Oberschenkel waagrecht ist. Fußspitze Richtung Schienbein ziehen.','Level 1: so halten. Ab Level 2: das Bein kräftig nach unten-hinten in den Boden drücken und gleichzeitig das andere Knie hochziehen.','Der Körper bleibt die ganze Zeit eine gerade Linie.'],
  cues:['Gerade Linie von Kopf bis Ferse','Knie hoch, Fuß unter die Hüfte','In den Boden drücken, nicht tippen'],
  fehler:['Hüfte knickt ein oder der Po steht nach hinten raus','Zu nah an der Wand, dadurch zu aufrecht','Fuß hängt locker statt angezogen'],
  sicher:'Rutschfeste Schuhe und trockener Boden. Nur an einer festen Wand, nie an Fenstern oder Türen.',
  stufen:[
   ['Halten','3 × 10 s pro Bein, 30 s Pause','Linie Kopf–Ferse bleibt gerade, Oberschenkel waagrecht, Fuß angezogen','2 Einheiten hintereinander alle Haltezeiten ohne Einknicken'],
   ['Einzelwechsel','3 × 5 Wechsel pro Bein, langsam und kräftig, 30 s Pause','Jeder Wechsel endet in derselben sauberen Position, Becken bleibt ruhig','2 Einheiten hintereinander alle Wechsel sauber'],
   ['Schnelle Serien','4 × 3 schnelle Wechsel am Stück, 45 s Pause','Auch schnell: gerade Linie, kurze kräftige Kontakte, kein Hüpfen','Höchstes Level. Hier bleiben und an Tempo und Sauberkeit feilen.']]},
 starts:{name:'Antritte',typ:'Kernübung – trainiert den Antritt direkt',
  ziel:'Die wichtigste Übung. Du trainierst die ersten Schritte mit voller Kraft und voller Erholung. Im Mannschaftstraining sprintest du meistens mit Ball oder schon müde – hier nicht.',
  start:'Nutze die Platzlinien: Torlinie bis Elfmeterpunkt sind 11 m, Torlinie bis Strafraumlinie 16,5 m. Hinter dem Ziel brauchst du 10 m Auslauf.',
  ablauf:['Startposition einnehmen und 2 Sekunden ganz ruhig stehen.','Explosiv losstarten und mit vollem Einsatz bis über die Ziellinie beschleunigen.','Locker auslaufen, zurückgehen und die Pause komplett abwarten.'],
  extra:['<b>Fallstart:</b> aufrecht, Füße hüftbreit. Lass dich nach vorne fallen, bis du loslaufen musst.','<b>Hochstart:</b> ein Fuß vorne, der andere eine Fußlänge dahinter. Gewicht auf dem vorderen Bein, leicht vorgebeugt.','<b>Fußballstarts:</b> seitlich stehend (Schulter zeigt zum Ziel), drei Schritte rückwärts traben und umdrehen, aus der Liegestützposition hochdrücken.'],
  cues:['Den Boden nach hinten wegschieben','Vorlage halten, Kopf in Verlängerung des Rückens','Arme kräftig: Hand von Hüfte bis Kinn'],
  fehler:['Nach zwei Schritten schon aufrecht','Kleine Trippelschritte statt kräftiger Abdrücke','Zu kurze Pausen – dann wird es Ausdauertraining','Vor der Ziellinie abbremsen'],
  sicher:'Nur nach dem Aufwärmen. Ebener, trockener Rasen und Schuhe mit Grip. Wird ein Antritt spürbar langsamer oder unsauber, ist der Satz vorbei. Ziehen im hinteren Oberschenkel: sofort aufhören.',
  stufen:[
   ['Fallstart, 11 m','5 Antritte, 60 s Pause','Kräftige erste drei Schritte, Vorlage bis etwa zum fünften Schritt','2 Einheiten hintereinander alle Antritte mit vollem Einsatz und den drei Cues'],
   ['Hochstart, 11 m','5 Antritte, 60 s Pause','Erster Schritt geht kräftig nach vorne, kein Hüpfer und kein Schritt zurück','2 Einheiten hintereinander sauber'],
   ['Hochstart, 16,5 m','5 Antritte, 90 s Pause','Du richtest dich gleichmäßig auf, nicht plötzlich','2 Einheiten hintereinander sauber und gleich schnell'],
   ['Fußballstarts, 16,5 m','6 Antritte (2 je Startart), 90 s Pause','Nach der Drehung sofort in Vorlage, gleiche Qualität wie beim Hochstart','Höchstes Level. Mehr Antritte bringen nichts – feile an der Qualität.']]},
 split:{name:'Split Squat',typ:'Kraftaufbau – Voraussetzung',
  ziel:'Macht Oberschenkel und Gesäß kräftiger, jedes Bein für sich – wie beim Sprinten. Stärkere Beine können mehr Kraft in den Boden bringen. Das ist die Grundlage, nicht der Antritt selbst.',
  start:'Großer Schritt: vorderer Fuß flach, hinterer Fuß auf den Zehenballen. Füße hüftbreit wie auf Schienen, nicht auf einem Seil. Oberkörper aufrecht, leicht nach vorne geneigt.',
  ablauf:['In 3 Sekunden gerade nach unten sinken, bis das hintere Knie fast den Boden berührt.','Ab Level 3: unten 1 Sekunde halten.','Über die ganze vordere Fußsohle kräftig hochdrücken.','Alle Wiederholungen mit einem Bein, dann Seite wechseln.'],
  cues:['Runter wie ein Fahrstuhl, nicht nach vorne','Vorderes Knie zeigt über die Zehen','Druck über die ganze Fußsohle'],
  fehler:['Vorderes Knie knickt nach innen','Vordere Ferse hebt ab','Oberkörper kippt weit nach vorne oder zur Seite','Runterplumpsen statt kontrolliert senken'],
  sicher:'Bei Knieschmerzen: Bewegung kürzer machen oder ein Level zurück. Ab Level 2 eine stabile Stufe nutzen, die nicht wegrutschen kann.',
  stufen:[['Frei, 3 s runter','2 × 8–10 pro Bein, 60 s Pause','Hinteres Knie fast am Boden, vorderes Knie über dem Fuß, kein Wackeln','2 Einheiten hintereinander 2 × 10 sauber'],['Bulgarisch: hinterer Fuß auf einer Treppenstufe, 3 s runter','2 × 6–10 pro Bein, 90 s Pause','Vorderes Knie stabil, Becken gerade, Stufe bleibt fest','2 Einheiten hintereinander 2 × 10 sauber'],['Bulgarisch, 3 s runter und 1 s Pause unten','3 × 6–10 pro Bein, 90 s Pause','Pause ohne Absacken, kein Schwung beim Hochkommen','2 Einheiten hintereinander 3 × 10 sauber'],['Bulgarisch mit Extra-Halbe: ganz runter, halb hoch, wieder ganz runter, dann ganz hoch','3 × 5–8 pro Bein, 90 s Pause','Beide Abwärtsbewegungen langsam, Knie bleibt über dem Fuß','Schaffst du 3 × 8 sauber, reicht dein Körpergewicht nicht mehr: mit Kurzhanteln weiter (Level 5), sonst mit dem Trainer über Zusatzlast sprechen.'],['Bulgarisch mit Kurzhanteln in beiden Händen, 3 s runter','3 × 6–8 pro Bein, 90 s Pause','Gleiche Technik wie ohne Gewicht, Schultern bleiben unten','2 Einheiten hintereinander 3 × 8 sauber: 1–2 kg mehr pro Hand','kh']]},
 bridge:{name:'Einbeinige Hüftbrücke',typ:'Kraftaufbau – Voraussetzung',
  ziel:'Kräftigt Gesäß und hintere Oberschenkel – die Muskeln, die dich beim Abdruck nach vorne schieben. Kräftige hintere Oberschenkel helfen dir auch, schnelle Sprints gut zu vertragen.',
  start:'Rückenlage, Arme seitlich am Boden. Ein Fuß nah am Po, Knie gebeugt. Das andere Bein anheben.',
  ablauf:['Ferse in den Boden drücken (ab Level 2 auf die Treppenstufe).','Hüfte hochschieben, bis Schulter, Hüfte und Knie eine Linie bilden. 2 Sekunden halten.','In 3 Sekunden absenken, Po nur kurz antippen.'],
  cues:['Über die Ferse drücken','Po fest, Rippen unten','Becken bleibt waagrecht'],
  fehler:['Hohlkreuz statt Hüftstreckung','Becken kippt zur Seite des freien Beins','Mit Schwung hochwerfen'],
  sicher:'Krampft der hintere Oberschenkel: ausschütteln, Fuß näher an den Po. Ab Level 2 nur eine stabile Stufe, Bank oder ein Sofa.',
  stufen:[['Einbeinig am Boden, 2 s oben halten','2 × 10–12 pro Bein, 45 s Pause','Becken bleibt waagrecht, kein Hohlkreuz','2 Einheiten hintereinander 2 × 12 sauber'],['Einbeinig, Ferse auf der Treppenstufe','2 × 8–12 pro Bein, 60 s Pause','Becken sackt nicht ab, beide Seiten gleich','2 Einheiten hintereinander 2 × 12 sauber'],['Einbeinig auf der Stufe, Bein fast gestreckt, 3 s runter','3 × 6–10 pro Bein, 60 s Pause','Hoch ohne Ruck, Becken waagrecht','2 Einheiten hintereinander 3 × 10 sauber'],['Hamstring-Walkout: in der Brücke die Fersen in kleinen Schritten vom Po weg und zurück','3 × 4–6 Walkouts, 90 s Pause','Hüfte bleibt die ganze Zeit oben, kleine Schritte','Bei 3 × 6 sauber: mit Kurzhanteln weiter (Level 5), sonst mit dem Trainer über Zusatzlast sprechen. Bei Krampf: Fersen näher an den Po.'],['Einbeiniger Hip Thrust: Schultern auf einer Treppenstufe, Kurzhantel auf der Hüfte','3 × 6–10 pro Bein, 90 s Pause','Hantel liegt ruhig, Becken waagrecht, oben Schulter–Hüfte–Knie in einer Linie','2 Einheiten hintereinander 3 × 10 sauber: 1–2 kg mehr','kh']]},
 stairs:{name:'Treppensprint',typ:'Schnellkraft – trainiert den Antritt direkt',
  ziel:'Die Treppe zwingt dich in die Vorlage und zu schnellen, kräftigen Abdrücken – wie beim Antritt. Bergauf ist die Belastung für Knie und Sprunggelenk geringer als beim Sprint auf der Ebene.',
  start:'Außentreppe oder Tribüne mit 10–15 normal hohen Stufen und Geländer. Kein Treppenhaus, keine Wendeltreppe. Stell dich eine Fußlänge vor die erste Stufe.',
  ablauf:['Kraftvoll losstarten und die Stufen hochsprinten.','Die Arme arbeiten wie beim Sprint.','Oben anhalten und langsam hinuntergehen – nicht laufen. Das ist deine Pause.'],
  cues:['Fuß sicher aufsetzen, nicht nur antippen','Vorlage, Blick drei Stufen voraus','Schnelle Arme, schnelle Beine'],
  fehler:['An der Stufenkante hängen bleiben','Aufrecht hochlaufen','Die Treppe hinunterrennen'],
  sicher:'Nur trockene, gut beleuchtete Treppen. Nie mehr als zwei Stufen auf einmal, nie hinunterspringen. Sind andere auf der Treppe: warten.',
  stufen:[
   ['Jede Stufe, zügig (etwa 80 %)','4 Läufe à 10–15 Stufen; Pause: hinuntergehen + 30 s','Jede Stufe sauber getroffen, ruhiger Rhythmus','2 Einheiten hintereinander ohne Hängenbleiben'],
   ['Jede Stufe, maximal schnell','5 Läufe; Pause: hinuntergehen + 45 s','Schnelle Schritte, Vorlage bleibt, der letzte Lauf so schnell wie der erste','2 Einheiten hintereinander alle Läufe schnell und sauber'],
   ['Jede zweite Stufe, kraftvoll','5 Läufe; Pause: hinuntergehen + 60 s','Kräftiger Abdruck, sichere Landung auf der vorderen Fußhälfte','Höchstes Level. Mehr Stufen pro Schritt bringen kein Plus, nur mehr Risiko.']]},
 calf:{name:'Wadenheben an der Stufe',typ:'Kraftaufbau – Voraussetzung',
  ziel:'Deine Wade fängt bei jedem Sprintschritt ein Vielfaches deines Körpergewichts ab. Kräftige Waden machen den Fußaufsatz stabiler und federnder. Mit gebeugtem Knie trainierst du den tieferen Wadenmuskel, der beim Antritt besonders arbeitet.',
  start:'Mit dem Fußballen auf die Kante einer Treppenstufe, die Ferse hängt frei. Eine Hand leicht am Geländer oder an der Wand, nur fürs Gleichgewicht.',
  ablauf:['Ferse langsam unter die Stufenkante sinken lassen, bis du eine Dehnung spürst.','So hoch wie möglich auf den Fußballen drücken und oben halten.','In 3 Sekunden wieder absenken.'],
  cues:['Ganz hoch, ganz runter','Druck über den großen Zeh','Knie bleibt ruhig'],
  fehler:['Wippen mit kleinem Bewegungsweg','Fuß kippt nach außen','Sich am Geländer hochziehen'],
  sicher:'Nur auf einer rutschfesten Stufe. Schmerzen an der Achillessehne: ein Level zurück oder pausieren und abklären.',
  stufen:[['Einbeinig, Knie gestreckt, 2 s oben, 3 s runter','2 × 12–15 pro Bein, 45 s Pause','Voller Bewegungsweg, kein Wippen, Fuß gerade','2 Einheiten hintereinander 2 × 15 sauber'],['Einbeinig gestreckt + einbeinig mit leicht gebeugtem Knie','je 2 × 12–15 pro Bein, 45 s Pause','Mit gebeugtem Knie bleibt der Kniewinkel gleich','2 Einheiten hintereinander je 2 × 15 sauber'],['Wie Level 2, aber 5 s runter und unten 2 s in der Dehnung halten','je 2 × 10–12 pro Bein, 60 s Pause','Langsames Absenken ohne Absacken','2 Einheiten hintereinander je 2 × 12 sauber'],['Wie Level 3, dazu oben 3 s halten','je 3 × 8–12 pro Bein, 60 s Pause','Oben ganz hoch und ruhig, Knie bleibt still','Bei je 3 × 12 sauber: mit Kurzhantel weiter (Level 5), sonst mit dem Trainer über Zusatzlast sprechen.'],['Einbeinig mit Kurzhantel in der Hand der Trainingsseite, 2 s oben, 3 s runter','3 × 8–12 pro Bein, 60 s Pause','Voller Bewegungsweg trotz Gewicht, kein Wippen','2 Einheiten hintereinander 3 × 12 sauber: 2 kg mehr','kh']]},
 skip:{name:'Dribbling und A-Skip',typ:'Technik – unterstützend',
  ziel:'Du übst Haltung und Rhythmus für schnelles Laufen: aufrecht, Knie nach vorne, Fuß aktiv unter der Hüfte aufsetzen. Das macht dich nur schneller, wenn du es direkt danach im Sprint anwendest.',
  start:'Gerade Strecke von 20 m auf dem Rasen. Aufrecht stehen, Blick nach vorne, Arme im 90°-Winkel.',
  ablauf:['Dribbling: kleine, schnelle Schritte, bei denen die Ferse nur knapp vom Boden abhebt. Du rollst über den Fußballen.','A-Skip: im Hopserlauf ein Knie hochziehen, bis der Oberschenkel waagrecht ist, und den Fuß aktiv nach unten-hinten unter die Hüfte setzen.','Arme gegengleich mitschwingen. Am Ende jeder Strecke locker weiterlaufen.'],
  cues:['Groß sein, Hüfte hoch','Fuß unter die Hüfte, nicht nach vorne','Fußspitze bleibt oben'],
  fehler:['Nach hinten lehnen','Fuß weit vor dem Körper aufsetzen','Schwere, laute Kontakte'],
  sicher:'Ebener Rasen, Schuhe mit Grip. Die Übung ist leicht – sie darf dich nicht müde machen.',
  stufen:[
   ['Fußgelenk-Dribbling','2 × 15 m, zurückgehen als Pause','Aufrecht, kurze leise Kontakte, Ferse knapp über dem Boden','2 Einheiten hintereinander sauber'],
   ['A-Skip langsam','2 × 20 m, zurückgehen als Pause','Oberschenkel waagrecht, Fuß setzt unter der Hüfte auf','2 Einheiten hintereinander sauber'],
   ['A-Skip zügig mit Übergang in einen Lauf','3 × 10 m A-Skip + 20 m lockerer Lauf','Die Haltung aus dem A-Skip bleibt im Lauf erhalten','Höchstes Level. Hier bleiben.']]},
 pogo:{name:'Pogo-Hüpfer',typ:'Reaktivkraft – Voraussetzung',
  ziel:'Du lernst, den Boden ganz kurz und federnd zu berühren – wie bei schnellen Sprintschritten. Das Sprunggelenk bleibt fest wie eine Feder.',
  start:'Aufrecht auf ebenem Rasen, Füße hüftbreit, Knie fast gestreckt, Arme locker.',
  ablauf:['Aus dem Fußgelenk heraus nach oben hüpfen, nur wenige Zentimeter hoch.','Auf dem Fußballen landen, die Ferse berührt den Boden kaum.','Sofort wieder abspringen. Die Knie bleiben fast gestreckt.'],
  cues:['Boden ist heiß','Fußspitze oben, Fußgelenk fest','Leise landen'],
  fehler:['Tief in die Knie gehen','Laute, lange Kontakte','Ferse knallt auf den Boden'],
  sicher:'Nicht auf hartem Asphalt. Bei Schmerzen an Schienbein oder Achillessehne aufhören und abklären. Immer vor den Sprints, nie danach.',
  stufen:[
   ['Beidbeinig auf der Stelle','3 × 10 Kontakte, 45 s Pause','Gleichmäßiger Rhythmus, kurze leise Kontakte','2 Einheiten hintereinander sauber'],
   ['Beidbeinig vorwärts','3 × 10 Kontakte, 45 s Pause','Gleich kurze Kontakte trotz Vorwärtsbewegung','2 Einheiten hintereinander sauber'],
   ['Einbeinig auf der Stelle','2 × 8 Kontakte pro Bein, 45 s Pause','Knie und Hüfte bleiben ruhig, kein Einknicken','2 Einheiten hintereinander sauber'],
   ['Einbeinig vorwärts','2 × 8 Kontakte pro Bein, 60 s Pause','Gerade Linie, kurze Kontakte','Höchstes Level. Nicht mehr Kontakte – Qualität halten.']]},
 fly:{name:'Steigerungsläufe und fliegende Sprints',typ:'Kernübung – trainiert die Höchstgeschwindigkeit direkt',
  ziel:'Höchstgeschwindigkeit trainierst du nur, wenn du wirklich so schnell läufst. Hier läufst du mit Anlauf und voller Erholung – Kraftübungen können das nicht ersetzen.',
  start:'An der Seitenlinie entlang, damit genug Platz ist. Für die fliegenden Sprints legst du drei Markierungen (Flasche, Jacke): Start, Beginn der Vollgas-Zone nach 20 m, Ende der Zone. 10 m sind etwa 13 große Schritte.',
  ablauf:['Langsam loslaufen und über den Anlauf immer schneller werden.','In der Vollgas-Zone so schnell laufen, wie du kannst – aufrecht und locker.','Hinter der Zone langsam auslaufen, zurückgehen und die Pause komplett abwarten.'],
  cues:['Groß und locker – Gesicht und Schultern entspannt','Fuß unter die Hüfte setzen','Arme schnell, nicht verkrampft'],
  fehler:['Pausen verkürzen – dann wirst du langsamer','In der Zone nach vorne lehnen oder verkrampfen','Weiterlaufen, obwohl der letzte Lauf deutlich langsamer war'],
  sicher:'Nur gut aufgewärmt, auf trockenem Rasen. Spürst du ein Ziehen im hinteren Oberschenkel: sofort aufhören, nicht „noch einen“ laufen. Hattet ihr am Vortag Maximalsprints im Team: heute nicht.',
  stufen:[
   ['Steigerungslauf bis etwa 80 %','4 × 50 m (Torlinie bis Mittellinie), zurückgehen als Pause','Aufrecht, locker, gleichmäßiges Schneller-Werden','2 Einheiten hintereinander sauber und ohne Beschwerden am Folgetag'],
   ['Steigerungslauf bis etwa 95 %','4 × 50 m, 2 min Pause','Auch am Ende locker, keine Verkrampfung','2 Einheiten hintereinander sauber, ohne Beschwerden'],
   ['Fliegend: 20 m Anlauf + 10 m Vollgas','4 Läufe, 2–3 min Pause','In der Zone aufrecht, Fuß unter der Hüfte, alle Läufe gleich schnell','2 Einheiten hintereinander sauber, ohne Beschwerden'],
   ['Fliegend: 20 m Anlauf + 20 m Vollgas','3–4 Läufe, 3 min Pause','Wie Level 3, auch auf der längeren Zone','Höchstes Level. Mehr Läufe bringen nichts – lieber frisch und schnell.']]},
 land:{name:'Springen, Landen, Halten',typ:'Dynamische Stabilität – direkt',
  ziel:'Du lernst, nach Sprüngen und beim Abbremsen sofort stabil zu stehen. Knie, Hüfte und Fuß bleiben in einer Linie. Das schützt deine Knie und hilft dir, nach einer Landung gleich weiterzuspielen.',
  start:'Ebener Rasen, Füße hüftbreit, leicht in den Knien.',
  ablauf:['Abspringen wie im Level beschrieben.','Leise landen: Hüfte nach hinten, Knie über dem Fuß.','3 Sekunden ganz ruhig halten, ohne nachzuhüpfen. Dann neu aufstellen.'],
  cues:['Leise wie eine Katze','Knie zeigt über die Zehen','Landen und einfrieren'],
  fehler:['Knie knickt nach innen','Steif landen mit gestreckten Beinen','Nachhüpfen oder Armrudern'],
  sicher:'Kurze, niedrige Sprünge – es geht um die Landung, nicht um die Weite. Rutschfester, ebener Boden.',
  stufen:[['Beidbeinig abspringen, einbeinig landen','2 × 4 pro Bein, 60 s Pause','Standknie über dem Fuß, Becken gerade, 3 s ruhig','2 Einheiten hintereinander alle Landungen sauber'],['Einbeinig vorwärts hüpfen und landen','2 × 4 pro Bein, 60 s Pause','Gleiche Qualität trotz Absprung auf einem Bein','2 Einheiten hintereinander sauber'],['Seitlich von einem Bein aufs andere springen','2 × 5 pro Seite, 2 s halten, 60 s Pause','Seitliche Kraft wird sofort abgefangen, Knie knickt nicht nach innen','2 Einheiten hintereinander sauber'],['Zickzack: einbeinig schräg vorwärts über eine Linie hin und her','2 × 4 Sprünge pro Bein, jede Landung 2 s halten, 60 s Pause','Jede Landung sofort stabil, trotz wechselnder Richtung','Höchstes Level. Weite nur steigern, wenn jede Landung sauber bleibt.']]},
 stepdown:{name:'Einbeinige Kniebeuge an der Stufe',typ:'Einbeinige Kontrolle und Kraft',
  ziel:'Kräftigt das Bein und trainiert die Kontrolle von Hüfte, Knie und Fuß – genau das, was beim Abstoppen, Landen und in Zweikämpfen auf einem Bein gefragt ist.',
  start:'Stell dich seitlich an die unterste Treppenstufe, auf ein Bein. Das freie Bein hängt neben der Stufe in der Luft. Geländer in Reichweite, aber nicht festhalten.',
  ablauf:['In 3 Sekunden mit dem Standbein in die Knie gehen, Hüfte nach hinten.','Die freie Ferse tippt kurz auf den Boden – ohne Gewicht abzugeben.','Über die ganze Fußsohle wieder hochdrücken.'],
  cues:['Knie über dem zweiten Zeh','Becken bleibt waagrecht','Ferse tippt nur'],
  fehler:['Knie knickt nach innen','Becken kippt zur Seite','Auf die freie Ferse plumpsen'],
  sicher:'Nur auf einer festen, rutschfesten Stufe. Bei Knieschmerzen weniger tief oder ein Level zurück.',
  stufen:[['Step-down frei von der untersten Stufe, 3 s runter','2 × 8 pro Bein, 60 s Pause','Knie über dem Fuß, Becken gerade, Ferse tippt nur','2 Einheiten hintereinander sauber'],['Step-down von der 2. Stufe, 3 s runter','2 × 8 pro Bein, 60 s Pause','Gleiche Kontrolle bei größerer Tiefe','2 Einheiten hintereinander sauber'],['Von der 2. Stufe, 3 s runter und 1 s kurz über dem Boden halten','3 × 6–8 pro Bein, 60 s Pause','Halten ohne Wackeln, Ferse berührt den Boden nicht','2 Einheiten hintereinander 3 × 8 sauber'],['Einbeinige Kniebeuge rückwärts bis zum Antippen der 2. Stufe mit dem Po, sofort wieder hoch','3 × 5–8 pro Bein, 90 s Pause','Nicht absitzen, Knie über dem Fuß, freies Bein in der Luft','Bei 3 × 8 sauber: mit Kurzhanteln weiter (Level 5), sonst mit dem Trainer über Zusatzlast sprechen.'],['Step-down von der 2. Stufe mit Kurzhanteln, 3 s runter','3 × 6–8 pro Bein, 90 s Pause','Knie über dem Fuß, Becken gerade, Hanteln hängen ruhig','2 Einheiten hintereinander 3 × 8 sauber: 1–2 kg mehr pro Hand','kh']]},
 rdl:{name:'Standwaage',typ:'Einbeinige Kontrolle – Voraussetzung',
  ziel:'Trainiert Gleichgewicht und die Kraft der Hüfte und der hinteren Oberschenkel, wenn der Körper sich über einem Bein nach vorne neigt – wie beim Ballgewinn oder Abbremsen.',
  start:'Auf einem Bein stehen, Standknie leicht gebeugt. Arme hängen locker oder sind nach vorne gestreckt.',
  ablauf:['Oberkörper nach vorne neigen und gleichzeitig das freie Bein nach hinten strecken, bis Kopf und Ferse fast waagrecht sind.','Rücken bleibt lang, die Hüfte dreht nicht auf.','Kontrolliert zurück in den Stand.'],
  cues:['Kopf bis Ferse: eine Linie','Hüfte zeigt zum Boden','Standfuß krallt nicht'],
  fehler:['Hüfte dreht zur Seite auf','Runder Rücken','Standknie durchgestreckt'],
  sicher:'Barfuß oder in Laufschuhen auf ebenem Boden. Anfangs neben einer Wand, falls du das Gleichgewicht verlierst.',
  stufen:[['Frei, langsam','2 × 8 pro Bein, 45 s Pause','Becken waagrecht, Rücken lang, kein Wackeln','2 Einheiten hintereinander sauber'],['Frei, 3 s runter und 2 s halten','2 × 8 pro Bein, 45 s Pause','Halteposition ohne Absacken','2 Einheiten hintereinander sauber'],['Standwaage, dann schnell in die Laufposition: Knie nach vorne hoch','2 × 6 pro Bein, 60 s Pause','Schneller Übergang ohne Gleichgewichtsverlust','2 Einheiten hintereinander sauber'],['Wie Level 3, dazu ein kleiner Hüpfer auf dem Standbein und stabil landen','2 × 5 pro Bein, 60 s Pause','Landung sofort ruhig, Knie über dem Fuß','Höchstes Level ohne Gewicht. Mit Kurzhanteln gibt es Level 5 als Kraftvariante.'],['Einbeiniges Kreuzheben mit Kurzhantel in der Hand gegenüber dem Standbein','3 × 6–8 pro Bein, 60–90 s Pause','Hantel nah am Bein, Becken waagrecht, Rücken lang','2 Einheiten hintereinander 3 × 8 sauber: 1–2 kg mehr','kh']]},
 pushup:{name:'Liegestütz',typ:'Oberkörperkraft',
  ziel:'Kräftigt Brust, Schultern, Arme und Rumpfspannung. Ein kräftiger Oberkörper hilft dir, dich im Zweikampf mit Armen und Schultern zu behaupten. Belastet die Beine nicht – deshalb fast jeden Tag möglich.',
  start:'Hände etwas breiter als schulterbreit, Körper gestreckt. Je nach Level Hände auf einer Treppenstufe oder am Boden.',
  ablauf:['Körper wie ein Brett, Bauch und Po fest.','Langsam runter, bis die Brust fast die Stufe oder den Boden berührt.','Kräftig hochdrücken, ohne dass die Hüfte durchhängt.'],
  cues:['Körper wie ein Brett','Ellbogen schräg nach hinten, nicht zur Seite','Brust zuerst runter'],
  fehler:['Hüfte hängt durch oder Po steht hoch','Nur halbe Bewegung','Kopf fällt nach unten'],
  sicher:'Bei Schmerzen in Schulter oder Handgelenk ein Level zurück.',
  stufen:[['Hände auf der untersten Treppenstufe','3 × 8–12, 60 s Pause','Körper wie ein Brett, volle Bewegung','2 Einheiten hintereinander 3 × 12 sauber'],['Am Boden','3 × 6–15, 60 s Pause','Brust fast am Boden, Hüfte bleibt gerade','2 Einheiten hintereinander 3 × 15 sauber'],['Am Boden, 3 s runter','3 × 6–12, 60–90 s Pause','Tempo wird gehalten, kein Durchhängen','2 Einheiten hintereinander 3 × 12 sauber'],['Füße auf einer Treppenstufe, 3 s runter','3 × 6–12, 90 s Pause','Hüfte bleibt gerade trotz erhöhter Füße','Bei 3 × 12 sauber: unten 1 s Pause einbauen oder mit Gummiband weiter (Level 5).'],['Am Boden mit Gummiband: Band über den Rücken, Enden unter den Händen','3 × 6–12, 90 s Pause','Brett-Haltung trotz Widerstand, volle Bewegung','2 Einheiten hintereinander 3 × 12 sauber: stärkeres Band oder Band kürzer greifen','band']]},
 side:{name:'Seitstütz',typ:'Rumpf gegen seitliche Kräfte',
  ziel:'Kräftigt die seitliche Rumpfmuskulatur. Sie hält dich stabil, wenn du seitlich geschubst wirst oder dich auf einem Bein gegen einen Gegenspieler stemmst.',
  start:'Seitlich auf dem Boden, Ellbogen genau unter der Schulter. Beine gestreckt übereinander.',
  ablauf:['Hüfte hochdrücken, bis Kopf, Hüfte und Füße eine Linie bilden.','Je nach Level halten oder zusätzlich das obere Bein bzw. den oberen Arm bewegen.','Seite wechseln.'],
  cues:['Hüfte hoch und nach vorne','Ellbogen unter der Schulter','Ruhig weiteratmen'],
  fehler:['Hüfte sackt ab','Oberkörper kippt nach vorne','Luft anhalten'],
  sicher:'Bei Schulterschmerzen ein Level zurück.',
  stufen:[['Auf den Füßen','2 × 30 s pro Seite, 30 s Pause','Hüfte bleibt die ganze Zeit oben','2 Einheiten hintereinander sauber'],['Mit oberem Bein heben und senken','2 × 8 pro Seite, 30 s Pause','Hüfte bewegt sich nicht mit','2 Einheiten hintereinander sauber'],['Mit Rotation: oberen Arm unter dem Körper durchfädeln und wieder öffnen','2 × 8 pro Seite, 45 s Pause','Hüfte bleibt oben, Bewegung kommt aus dem Oberkörper','2 Einheiten hintereinander sauber'],['Rotation mit angehobenem oberen Bein','2 × 6 pro Seite, 45 s Pause','Hüfte bleibt oben, oberes Bein bleibt in der Luft','Höchstes Level. Tempo langsam halten.']]},
 bear:{name:'Bärenstand und Bear Crawl',typ:'Rumpf gegen Rotation, Kraftübertragung',
  ziel:'Trainiert die Verbindung zwischen Ober- und Unterkörper. Dein Rumpf lernt, sich nicht verdrehen zu lassen, während Arme und Beine arbeiten.',
  start:'Vierfüßlerstand: Hände unter den Schultern, Knie unter der Hüfte, Zehen aufgestellt. Knie 2–3 cm vom Boden abheben.',
  ablauf:['Rücken flach halten, als würde eine Wasserflasche darauf stehen.','Je nach Level halten, abwechselnd eine Schulter antippen oder vorwärts und seitwärts krabbeln.','Langsame, kleine Schritte: rechte Hand mit linkem Fuß, linke Hand mit rechtem Fuß.'],
  cues:['Rücken flach wie ein Tisch','Knie knapp über dem Boden','Langsam ist schwer – und richtig'],
  fehler:['Po geht hoch','Becken wackelt hin und her','Knie setzen ab'],
  sicher:'Weicher Untergrund ist angenehmer für die Hände. Bei Handgelenksschmerzen pausieren.',
  stufen:[['Bärenstand mit Schulter antippen','3 × 10 (abwechselnd), 30 s Pause','Rücken flach, Becken bleibt ruhig, Knie bleiben oben','2 Einheiten hintereinander sauber'],['Bear Crawl vorwärts und rückwärts','3 × 5 m hin und zurück, 45 s Pause','Rücken flach, kleine langsame Schritte','2 Einheiten hintereinander sauber'],['Bear Crawl seitwärts, dazu 4 × Schulter antippen','3 × 5 m pro Richtung, 45 s Pause','Rücken bleibt flach auch beim Seitwärtskrabbeln','2 Einheiten hintereinander sauber'],['Bärenstand: diagonal eine Hand und den gegenüberliegenden Fuß anheben, 2 s halten','3 × 6 pro Seite, 45 s Pause','Rücken bleibt flach, Becken kippt nicht','Höchstes Level. Langsamer machen statt weiter.']]},
 row:{name:'Ruderzug mit Gummiband',typ:'Oberkörperkraft – nur mit Gummiband',req:'band',
  ziel:'Kräftigt den oberen Rücken. Das ist der Ausgleich zu den Liegestützen: bessere Haltung und stabile Schultern im Zweikampf.',
  start:'Band auf Brusthöhe an einem festen Geländer oder Pfosten befestigen – nie an Türklinken oder etwas, das nachgeben kann. So weit zurückgehen, bis das Band leicht gespannt ist. Knie leicht gebeugt.',
  ablauf:['Arme lang, Band greifen.','Ellbogen eng am Körper nach hinten ziehen, bis die Hände neben den Rippen sind. 2 s halten.','Langsam nach vorne zurück.'],
  cues:['Schulterblätter in die Hosentaschen','Brust raus, Kopf lang','Langsam zurück'],
  fehler:['Schultern ziehen zu den Ohren','Mit dem Oberkörper nach hinten lehnen','Band schnalzt zurück'],
  sicher:'Band vor jeder Einheit auf Risse prüfen. Die Befestigung muss fest sein.',
  stufen:[
   ['Beidarmig, aufrecht','3 × 10–15, 2 s halten, 60 s Pause','Schulterblätter zusammen und nach unten, Oberkörper ruhig','2 Einheiten hintereinander 3 × 15 sauber'],
   ['Einarmig, Fuß der Gegenseite vorne','3 × 10–12 pro Arm, 60 s Pause','Oberkörper dreht nicht mit','2 Einheiten hintereinander 3 × 12 sauber'],
   ['Beidarmig, weiter weg vom Anker, 3 s zurück','3 × 8–12, 60 s Pause','Gleiche Haltung trotz mehr Spannung','2 Einheiten hintereinander 3 × 12 sauber'],
   ['Einarmig im Ausfallschritt-Stand, 3 s zurück','3 × 8–12 pro Arm, 60 s Pause','Becken und Schultern bleiben gerade','Höchstes Level. Bei 3 × 12 sauber: stärkeres Band.']]},
 pallof:{name:'Pallof-Press',typ:'Rumpf gegen Rotation – nur mit Gummiband',req:'band',
  ziel:'Trainiert den Rumpf gegen Drehung – wie wenn dich ein Gegenspieler seitlich zieht oder schiebt und du stabil bleiben musst.',
  start:'Band auf Brusthöhe seitlich an einem festen Geländer oder Pfosten. Seitlich zum Anker stehen, schulterbreit, leicht in den Knien. Band mit beiden Händen vor der Brust.',
  ablauf:['Bauch fest, Schultern unten.','Arme gerade nach vorne strecken. Das Band will dich zur Seite drehen – du lässt es nicht zu.','Kurz halten, langsam zurück zur Brust. Seite wechseln.'],
  cues:['Nicht drehen lassen','Hüfte und Schultern zeigen nach vorne','Ruhig weiteratmen'],
  fehler:['Oberkörper dreht zum Anker','Hohlkreuz','Luft anhalten'],
  sicher:'Band vor jeder Einheit auf Risse prüfen. Die Befestigung muss fest sein.',
  stufen:[
   ['Arme gestreckt halten','3 × 15 s pro Seite, 30 s Pause','Schultern und Becken drehen nicht','2 Einheiten hintereinander sauber'],
   ['Pallof-Press: Arme langsam vor und zurück','3 × 10 pro Seite, 30 s Pause','Kein Verdrehen bei jeder Wiederholung','2 Einheiten hintereinander sauber'],
   ['Im Halbkniestand, das Knie auf der Ankerseite unten','3 × 10 pro Seite, 45 s Pause','Becken bleibt gerade trotz schmalerer Basis','2 Einheiten hintereinander sauber'],
   ['Im Ausfallschritt-Stand, vorne 2 s halten','3 × 8 pro Seite, 45 s Pause','Ganzer Körper bleibt ruhig','Höchstes Level. Weiter weg vom Anker für mehr Spannung.']]},
 nordic:{name:'Nordic Hamstrings',typ:'Kraft hintere Oberschenkel – Verletzungsvorbeugung',
  ziel:'Die Übung mit der besten Studienlage gegen Verletzungen der hinteren Oberschenkel im Fußball. Die Muskeln arbeiten bremsend – genau so wie beim schnellen Laufen, wenn das Bein nach vorne schwingt.',
  start:'Knie auf ein Kissen oder eine gefaltete Jacke. Fersen fest verankern: unter einem schweren Sofa, einem Bett oder einer festen Bank – oder ein Mitspieler hält die Fersen. Körper aufrecht, Hüfte gestreckt, Hände vor der Brust.',
  ablauf:['Körper bleibt von Knie bis Kopf eine gerade Linie, die Hüfte knickt nicht ab.','So langsam wie möglich nach vorne kippen und mit den hinteren Oberschenkeln bremsen.','Wenn du nicht mehr halten kannst: mit den Händen abfangen wie bei einem Liegestütz, mit den Händen abdrücken und zurück in den Kniestand.'],
  cues:['Knie bis Kopf: eine Linie','Bremsen, bremsen, bremsen','Lieber abfangen als abknicken'],
  fehler:['Po nach hinten schieben, um Kraft zu sparen','Nach vorne fallen statt bremsen','Verankerung, die nachgibt'],
  sicher:'In den ersten Wochen gibt es starken Muskelkater – das ist normal, deshalb wenige Wiederholungen. Nie in den 2 Tagen vor einem Spiel. Stechender Schmerz im hinteren Oberschenkel: sofort aufhören und abklären.',
  stufen:[
   ['Teilbewegung: nur ein Stück nach vorne kippen, 3 s halten, zurück','2 × 5, 90 s Pause','Gerade Linie, Hüfte bleibt gestreckt','2 Einheiten hintereinander sauber und ohne starken Muskelkater danach'],
   ['Ganz nach vorne, so langsam wie möglich, mit den Händen abfangen','2 × 4–5, 90 s Pause','Mindestens bis zur Hälfte kontrolliert bremsen','2 Einheiten hintereinander sauber'],
   ['Ganz nach vorne, 4 s bis zum Abfangen','3 × 4–6, 90 s Pause','Gleichmäßiges Tempo bis kurz vor den Boden','2 Einheiten hintereinander 3 × 6 sauber'],
   ['Wie Level 3, dann ohne Abdrücken so weit wie möglich aus eigener Kraft zurück','3 × 3–5, 2 min Pause','Kein Abknicken in der Hüfte beim Hochkommen','Höchstes Level. Mehr Wiederholungen bringen wenig – Tempo und Kontrolle halten.']]},
 copenhagen:{name:'Copenhagen',typ:'Kraft Oberschenkel-Innenseite – Verletzungsvorbeugung',
  ziel:'Kräftigt die Adduktoren an der Oberschenkel-Innenseite. Die Übung senkt nachweislich Leistenprobleme bei Fußballern – Schuss, Pass und Richtungswechsel belasten genau diese Muskeln.',
  start:'Seitstütz auf dem Unterarm, Ellbogen unter der Schulter. Das obere Bein liegt auf einer erhöhten Stufe (2. oder 3. Treppenstufe, Bank oder Sofa) – je nach Level mit dem Knie oder dem Fuß. Das untere Bein liegt zunächst am Boden.',
  ablauf:['Mit dem oberen Bein in die Stufe drücken und die Hüfte hochheben, bis Kopf, Hüfte und Knie eine Linie bilden.','Das untere Bein vom Boden lösen.','Halten oder kontrolliert senken und heben, je nach Level. Seite wechseln.'],
  cues:['Oberes Bein drückt in die Stufe','Hüfte hoch, nicht nach hinten','Ruhig weiteratmen'],
  fehler:['Hüfte sackt ab','Oberkörper dreht nach vorne','Mit Schwung hochkommen'],
  sicher:'Stufe muss fest stehen. Bei Schmerzen in der Leiste sofort aufhören und abklären. Leichter Muskelkater an der Innenseite in den ersten Wochen ist normal.',
  stufen:[
   ['Kurzer Hebel: Knie auf der Stufe, Hüfte heben und halten','2 × 15 s pro Seite, 45 s Pause','Gerade Linie, unteres Bein in der Luft','2 Einheiten hintereinander 2 × 20 s sauber'],
   ['Kurzer Hebel: Hüfte langsam senken und heben','2 × 6–8 pro Seite, 45 s Pause','Bewegung nur aus der Hüfte, kein Verdrehen','2 Einheiten hintereinander 2 × 8 sauber'],
   ['Langer Hebel: Fuß auf der Stufe, Hüfte heben und halten','2 × 15–20 s pro Seite, 60 s Pause','Knie und Hüfte bleiben gestreckt, Linie Kopf bis Fuß','2 Einheiten hintereinander 2 × 20 s sauber'],
   ['Langer Hebel: Hüfte langsam senken und heben','2 × 5–8 pro Seite, 60 s Pause','Kontrolliert ohne Absacken','Höchstes Level. Hier bleiben und sauber halten.']]}
};

EX.pogo.kind='explo';
EX.jump2={kind:'explo',name:'Sprungkraft beidbeinig',typ:'Explosivität – Schnellkraft',
 ziel:'Trainiert, Kraft in kürzester Zeit zu entwickeln – die Grundlage für Antritt, Kopfball und Durchsetzen im Duell. Jeder Sprung mit 100 % Einsatz, dafür wenige Wiederholungen und volle Pausen.',
 start:'Ebener Rasen, für Level 2 eine feste Außentreppe. Füße hüftbreit, Arme locker.',
 ablauf:['Kurz und schnell in die Knie gehen, Arme nach hinten schwingen.','Explosiv abspringen und die Arme kräftig nach vorne-oben reißen.','Leise und stabil landen, 2 s halten. Neu aufstellen, kurz durchatmen.'],
 cues:['So schnell wie möglich vom Boden weg','Arme reißen mit','Landen und einfrieren'],
 fehler:['Zu tief und langsam ausholen','Knie knicken bei der Landung nach innen','Sprünge ohne Pause aneinanderreihen (außer Level 4)'],
 sicher:'Nur frisch, direkt nach dem Aufwärmen. Nicht auf Asphalt. Bei Level 2 nur auf die Treppe hinauf springen, nie hinunter – hinunter wird gegangen. Wird ein Sprung spürbar schlechter: Satz beenden.',
 stufen:[
  ['Strecksprung aus der Viertelkniebeuge, maximal hoch','3 × 4, 60 s Pause','Maximale Höhe, leise Landung, Knie über den Füßen','2 Einheiten hintereinander alle Sprünge maximal und sauber gelandet'],
  ['Treppensprung: beidbeinig auf die 2. oder 3. Stufe hinauf','3 × 4, hinuntergehen, 60 s Pause','Landung oben leise und mit dem ganzen Fuß auf der Stufe','2 Einheiten hintereinander sauber'],
  ['Weitsprung aus dem Stand, maximal','3 × 3, 90 s Pause','Weite Landung ohne Zurückfallen, 2 s stabil','2 Einheiten hintereinander sauber'],
  ['Doppelter Weitsprung: landen und sofort weiterspringen','3 × 2, 90 s Pause','Kurzer Bodenkontakt zwischen den Sprüngen, zweite Landung stabil','Höchstes Level. Landepunkt mit dem Schuh markieren und die Weite vergleichen.']]};
EX.jump1={kind:'explo',name:'Sprungkraft einbeinig und seitlich',typ:'Explosivität – Schnellkraft',
 ziel:'Explosivität auf einem Bein und zur Seite – so wie beim ersten Schritt, beim Abdruck nach einer Finte oder beim Hochspringen aus dem Lauf.',
 start:'Ebener Rasen, für Level 3 die unterste Stufe einer festen Außentreppe.',
 ablauf:['Auf einem Bein kurz ausholen.','Explosiv abspringen, je nach Level nach vorne, zur Seite oder auf die Stufe.','Stabil landen und 2 s halten.'],
 cues:['Explosiv weg vom Boden','Landen und einfrieren','Knie über dem Fuß'],
 fehler:['Landung mit nach innen knickendem Knie','Nachhüpfen','Zu viele Sprünge ohne Pause'],
 sicher:'Nur frisch und nach dem Aufwärmen. Level 3 nur hinauf springen, hinunter gehen. Schmerzen in Knie oder Ferse: aufhören.',
 stufen:[
  ['Einbeiniger Weitsprung (Hop), auf demselben Bein landen','3 × 3 pro Bein, 60 s Pause','Weite mit sofort stabiler Landung, 2 s halten','2 Einheiten hintereinander sauber'],
  ['Skater-Sprung auf Weite: seitlich von einem Bein aufs andere','3 × 4 pro Seite, 60 s Pause','Weit und explosiv, Landung sofort stabil','2 Einheiten hintereinander sauber'],
  ['Einbeinig auf die unterste Stufe hinauf springen','3 × 4 pro Bein, 60 s Pause','Landung oben auf einem Bein, Knie über dem Fuß','2 Einheiten hintereinander sauber'],
  ['Dreisprung einbeinig: drei Hops in Folge auf Weite','3 × 1 pro Bein, 2 min Pause','Kurze Kontakte, letzte Landung stabil','Höchstes Level. Weite markieren und vergleichen.']]};
EX.pushx={kind:'explo',name:'Explosiver Liegestütz',typ:'Explosivität – Oberkörper',
 ziel:'Schnellkraft für Brust, Schultern und Arme – hilft beim Wegdrücken im Zweikampf und beim schnellen Aufstehen nach einem Sturz.',
 start:'Liegestützposition, Körper wie ein Brett. Für Level 1 Hände auf einer Treppenstufe. Weicher Untergrund wie Rasen oder Matte.',
 ablauf:['Kontrolliert nach unten.','So explosiv nach oben drücken, dass die Hände den Boden kurz verlassen.','Weich mit leicht gebeugten Armen abfangen. Kurz neu aufstellen.'],
 cues:['Explosiv weg vom Boden','Körper bleibt ein Brett','Weich abfangen'],
 fehler:['Hüfte hängt durch','Mit gestreckten Armen landen','Weitermachen, obwohl die Sprünge kleiner werden'],
 sicher:'Nicht auf Stein oder Fliesen. Bei Schmerzen im Handgelenk oder in der Schulter aufhören.',
 stufen:[
  ['Hände auf einer Treppenstufe, explosiv abdrücken','3 × 5, 60 s Pause','Hände lösen sich bei jeder Wiederholung','2 Einheiten hintereinander sauber'],
  ['Am Boden, Hände lösen sich kurz','3 × 5, 60 s Pause','Brett-Haltung, weiche Landung','2 Einheiten hintereinander sauber'],
  ['Klatsch-Liegestütz','3 × 4–5, 90 s Pause','Klatschen vor der Brust, sicher abfangen','2 Einheiten hintereinander sauber'],
  ['Klatsch-Liegestütz, nach dem Abfangen sofort die nächste','3 × 4, 90 s Pause','Kurzer Kontakt ohne Einknicken','Höchstes Level. Qualität halten, nicht mehr Wiederholungen.']]};
EX.row={name:'Rudern am Geländer',typ:'Oberkörperkraft – Zug',
 ziel:'Kräftigt den oberen Rücken und die Arme – der Ausgleich zu den Liegestützen. Ein starker Rücken hilft, im Zweikampf den Gegenspieler zu halten und aufrecht zu bleiben.',
 start:'Ein festes, waagrechtes Geländer auf Hüfthöhe (Bande am Sportplatz, Terrassen- oder Balkongeländer). Mit beiden Händen greifen, Füße nach vorne setzen und den gestreckten Körper zurücklehnen.',
 ablauf:['Körper bleibt von Kopf bis Ferse gerade.','Brust zum Geländer ziehen, Ellbogen eng nach hinten. Oben 1 s halten.','Langsam zurück, bis die Arme gestreckt sind.'],
 cues:['Körper wie ein Brett','Schulterblätter zusammen','Langsam zurück'],
 fehler:['Hüfte hängt durch','Schultern ziehen zu den Ohren','Nur mit den Armen zappeln statt ganz zu ziehen'],
 sicher:'Nur an einem Geländer, das wirklich fest ist und nicht wackelt – vorher kräftig daran rütteln. Keine schrägen Treppengeländer.',
 stufen:[
  ['Steil: Füße nah am Geländer','3 × 8–12, 60 s Pause','Gerader Körper, Brust berührt fast das Geländer','2 Einheiten hintereinander 3 × 12 sauber'],
  ['Flacher: Füße weiter nach vorne','3 × 6–12, 60 s Pause','Gleiche Qualität bei flacherem Körper','2 Einheiten hintereinander 3 × 12 sauber'],
  ['Flach, 3 s zurück und oben 2 s halten','3 × 6–10, 90 s Pause','Kein Durchhängen beim Halten','2 Einheiten hintereinander 3 × 10 sauber'],
  ['Einarmig, steil','3 × 5–8 pro Arm, 90 s Pause','Körper dreht nicht ein','Höchstes Level. Flacher werden oder langsamer zurück.'],
  ['Mit Gummiband: einarmiges Rudern im Ausfallschritt, Band am Pfosten','3 × 8–12 pro Arm, 60 s Pause','Becken und Schultern bleiben gerade','2 Einheiten hintereinander 3 × 12 sauber: stärkeres Band','band']]};
EX.rollout={name:'Handtuch-Rollout',typ:'Rumpfkraft – gegen Hohlkreuz',
 ziel:'Eine der härtesten Rumpfübungen ohne Geräte. Der Bauch muss verhindern, dass du ins Hohlkreuz fällst – das stabilisiert dich im Zweikampf und beim Schuss.',
 start:'Glatter Boden (Fliesen, Laminat, Halle). Kniestand auf einem Kissen, Hände auf einem Handtuch vor den Knien.',
 ablauf:['Bauch und Po fest, Rücken leicht rund.','Hände langsam nach vorne schieben, Hüfte geht mit nach vorne.','So weit raus, wie du ohne Hohlkreuz kommst, dann mit dem Bauch zurückziehen.'],
 cues:['Rippen runter, Bauch fest','Hüfte geht mit','Nur so weit, wie der Rücken hält'],
 fehler:['Hohlkreuz','Nur die Arme bewegen, Hüfte bleibt hinten','Zu schnell'],
 sicher:'Bei Schmerzen im unteren Rücken: weniger weit raus oder ein Level zurück.',
 stufen:[
  ['Unterarmstütz mit weit nach vorne geschobenen Ellbogen','3 × 20 s, 45 s Pause','Kein Hohlkreuz, Becken ruhig','2 Einheiten hintereinander 3 × 30 s sauber'],
  ['Rollout kniend, halbe Strecke','3 × 6–10, 60 s Pause','Rücken bleibt gleich, Bewegung langsam','2 Einheiten hintereinander 3 × 10 sauber'],
  ['Rollout kniend, so weit wie möglich','3 × 5–8, 60 s Pause','Kein Hohlkreuz auch ganz vorne','2 Einheiten hintereinander 3 × 8 sauber'],
  ['Rollout kniend, vorne 2 s halten, 3 s raus','3 × 4–6, 90 s Pause','Halten ohne Absacken','Höchstes Level. Nächster Schritt nur mit dem Trainer: Rollout aus dem Stand.']]};
EX.pushup.stufen=[
  ['Am Boden','3 × 6–12, 60 s Pause','Körper wie ein Brett, Brust fast am Boden','2 Einheiten hintereinander 3 × 12 sauber'],
  ['Am Boden, 3 s runter und 1 s Pause unten','3 × 6–10, 90 s Pause','Pause ohne Durchhängen','2 Einheiten hintereinander 3 × 10 sauber'],
  ['Füße auf einer Treppenstufe, 3 s runter','3 × 6–10, 90 s Pause','Hüfte bleibt gerade trotz erhöhter Füße','2 Einheiten hintereinander 3 × 10 sauber'],
  ['Archer-Liegestütz: Hände weit, abwechselnd zu einer Seite absenken','3 × 4–8 pro Seite, 90 s Pause','Der belastete Arm macht die Arbeit, der andere bleibt fast gestreckt','Bei 3 × 8 pro Seite sauber: mit Gummiband weiter (Level 5), sonst langsamer absenken.'],
  ['Am Boden mit Gummiband: Band über den Rücken, Enden unter den Händen','3 × 6–12, 90 s Pause','Brett-Haltung trotz Widerstand, volle Bewegung','2 Einheiten hintereinander 3 × 12 sauber: stärkeres Band oder Band kürzer greifen','band']];
EX.pushup.sicher='Schaffst du am Boden noch keine 6 sauberen Wiederholungen, lege die Hände auf eine Treppenstufe, bis es geht. Bei Schmerzen in Schulter oder Handgelenk ein Level zurück.';
EX.side.stufen=[
  ['Mit oberem Bein heben und senken','2 × 8 pro Seite, 30 s Pause','Hüfte bewegt sich nicht mit','2 Einheiten hintereinander sauber'],
  ['Mit Rotation: oberen Arm unter dem Körper durchfädeln und wieder öffnen','2 × 8 pro Seite, 45 s Pause','Hüfte bleibt oben, Bewegung kommt aus dem Oberkörper','2 Einheiten hintereinander sauber'],
  ['Rotation mit angehobenem oberen Bein','2 × 6 pro Seite, 45 s Pause','Hüfte bleibt oben, oberes Bein bleibt in der Luft','2 Einheiten hintereinander sauber'],
  ['Stern: Seitstütz auf gestrecktem Arm, oberes Bein und oberer Arm gestreckt angehoben','2 × 20 s pro Seite, 45 s Pause','Gerade Linie, kein Absacken','Höchstes Level. Länger halten bis 30 s.']];

var RULES={"pogo": ["Zweimal hintereinander 3 × 10 Kontakte am Stück geschafft", "Zweimal hintereinander 3 × 10 Kontakte am Stück geschafft", "Zweimal hintereinander 2 × 8 pro Bein geschafft, ohne den anderen Fuß abzusetzen", "Höchstes Level."], "jump2": ["Zweimal hintereinander alle 12 Landungen 2 s gehalten, ohne Nachhüpfen", "Zweimal hintereinander alle 12 Sprünge oben auf der Stufe gelandet", "Zweimal hintereinander alle 9 Landungen 2 s gehalten", "Höchstes Level. Weite mit dem Schuh markieren und vergleichen."], "split": ["Zweimal hintereinander 2 × 10 pro Bein geschafft", "Zweimal hintereinander 2 × 10 pro Bein geschafft", "Zweimal hintereinander 3 × 10 pro Bein geschafft", "Zweimal hintereinander 3 × 8 pro Bein geschafft: mit Kurzhanteln weiter (Level 5) oder den Trainer fragen", "Zweimal hintereinander 3 × 8 pro Bein geschafft: 1–2 kg mehr"], "nordic": ["Zweimal hintereinander 2 × 5 geschafft", "Zweimal hintereinander 2 × 5 geschafft und jeweils bis zur Hälfte gebremst", "Zweimal hintereinander 3 × 6 geschafft", "Höchstes Level."], "bridge": ["Zweimal hintereinander 2 × 12 pro Bein geschafft", "Zweimal hintereinander 2 × 12 pro Bein geschafft", "Zweimal hintereinander 3 × 10 pro Bein geschafft", "Zweimal hintereinander 3 × 6 geschafft: mit Kurzhantel weiter (Level 5) oder den Trainer fragen", "Zweimal hintereinander 3 × 10 pro Bein geschafft: 1–2 kg mehr"], "calf": ["Zweimal hintereinander 2 × 15 pro Bein geschafft", "Zweimal hintereinander je 2 × 15 pro Bein geschafft", "Zweimal hintereinander je 2 × 12 pro Bein geschafft", "Zweimal hintereinander je 3 × 12 pro Bein geschafft: mit Kurzhantel weiter (Level 5) oder den Trainer fragen", "Zweimal hintereinander 3 × 12 pro Bein geschafft: 2 kg mehr"], "land": ["Zweimal hintereinander alle Landungen 3 s gehalten, ohne Nachhüpfen", "Zweimal hintereinander alle Landungen 3 s gehalten, ohne Nachhüpfen", "Zweimal hintereinander alle Landungen 2 s gehalten, ohne Nachhüpfen", "Höchstes Level."], "jump1": ["Zweimal hintereinander alle Landungen 2 s gehalten", "Zweimal hintereinander alle Landungen 2 s gehalten", "Zweimal hintereinander alle Landungen oben auf einem Bein", "Höchstes Level. Weite markieren und vergleichen."], "stepdown": ["Zweimal hintereinander 2 × 8 pro Bein geschafft, ohne die Ferse abzusetzen", "Zweimal hintereinander 2 × 8 pro Bein geschafft, ohne die Ferse abzusetzen", "Zweimal hintereinander 3 × 8 pro Bein geschafft", "Zweimal hintereinander 3 × 8 pro Bein geschafft: mit Kurzhanteln weiter (Level 5) oder den Trainer fragen", "Zweimal hintereinander 3 × 8 pro Bein geschafft: 1–2 kg mehr"], "rdl": ["Zweimal hintereinander 2 × 8 pro Bein geschafft, ohne den freien Fuß abzusetzen", "Zweimal hintereinander 2 × 8 pro Bein geschafft, ohne abzusetzen", "Zweimal hintereinander 2 × 6 pro Bein geschafft, ohne abzusetzen", "Höchstes Level ohne Gewicht. Mit Kurzhanteln gibt es Level 5.", "Zweimal hintereinander 3 × 8 pro Bein geschafft: 1–2 kg mehr"], "copenhagen": ["Zweimal hintereinander 2 × 20 s pro Seite gehalten", "Zweimal hintereinander 2 × 8 pro Seite geschafft", "Zweimal hintereinander 2 × 20 s pro Seite gehalten", "Höchstes Level."], "pushx": ["Zweimal hintereinander alle 15 Wiederholungen mit abhebenden Händen", "Zweimal hintereinander alle 15 Wiederholungen mit abhebenden Händen", "Zweimal hintereinander alle 15 Wiederholungen mit Klatschen", "Höchstes Level."], "pushup": ["Zweimal hintereinander 3 × 12 geschafft", "Zweimal hintereinander 3 × 10 geschafft", "Zweimal hintereinander 3 × 10 geschafft", "Zweimal hintereinander 3 × 8 pro Seite geschafft: mit Gummiband weiter (Level 5) oder langsamer absenken", "Zweimal hintereinander 3 × 12 geschafft: stärkeres Band"], "row": ["Zweimal hintereinander 3 × 12 geschafft", "Zweimal hintereinander 3 × 12 geschafft", "Zweimal hintereinander 3 × 10 geschafft", "Höchstes Level ohne Band. Bei 3 × 8 pro Arm: Füße weiter nach vorne.", "Zweimal hintereinander 3 × 12 pro Arm geschafft: stärkeres Band"], "rollout": ["Zweimal hintereinander 3 × 30 s gehalten", "Zweimal hintereinander 3 × 10 geschafft", "Zweimal hintereinander 3 × 8 geschafft", "Höchstes Level."], "side": ["Zweimal hintereinander 2 × 8 pro Seite geschafft, ohne abzusetzen", "Zweimal hintereinander 2 × 8 pro Seite geschafft, ohne abzusetzen", "Zweimal hintereinander 2 × 6 pro Seite geschafft, ohne abzusetzen", "Höchstes Level. Länger halten, bis 30 s."], "pallof": ["Zweimal hintereinander 3 × 15 s pro Seite gehalten", "Zweimal hintereinander 3 × 10 pro Seite geschafft", "Zweimal hintereinander 3 × 10 pro Seite geschafft", "Höchstes Level. Weiter weg vom Anker stellen."]};
Object.keys(RULES).forEach(function(k){if(!EX[k])return;RULES[k].forEach(function(t,i){if(EX[k].stufen[i])EX[k].stufen[i][3]=t;});});

var AREAS={
 basis:{short:'Basis',name:'Kraft und Stabilität',
  lead:'Ein Programm für alle. Zwei Beine-Einheiten und eine Einheit für Oberkörper und Rumpf. Sprints bekommst du genug im Mannschaftstraining.',
  note:'Kraft schafft die Grundlage für Antritt, Tempo und Zweikampf – schneller wirst du dadurch nicht automatisch, aber belastbarer und stabiler. Nordic Hamstrings und Copenhagen sind die wichtigsten Übungen gegen typische Fußballverletzungen.',
  sess:[
  {id:'b1',need:'g',name:'Einheit 1: Beine – Kraft',tag:'Pflicht · ca. 15 min, Fokus Explosivität ca. 18 min',where:'Zu Hause oder am Platz, mit Treppenstufe und Verankerung für die Füße',
   steps:[{min:'2',nm:'Aufwärmen',ds:'20 Hampelmänner, 10 Kniebeugen, 10 Ausfallschritte, 10 Beinpendel pro Bein'},{ex:'pogo',min:'2'},{ex:'jump2',min:'3',focus:'explo'},{ex:'split',min:'3'},{ex:'nordic',min:'3'},{ex:'bridge',min:'2'},{ex:'calf',min:'2'}],
   tip:'Die Pogo-Hüpfer kommen zuerst, solange du frisch bist. Danach Kraft. Die Nordic Hamstrings nie in den 2 Tagen vor einem Spiel.'},
  {id:'b2',need:'y',name:'Einheit 2: Beine – Kontrolle und Landung',tag:'Optional · ca. 14 min',where:'Rasen oder Halle, eine Treppenstufe oder Bank',
   steps:[{min:'2',nm:'Aufwärmen',ds:'2 min locker traben oder Hampelmänner, 10 Kniebeugen, 10 Ausfallschritte'},{ex:'land',min:'3',focus:'basis'},{ex:'jump1',min:'3',focus:'explo'},{ex:'stepdown',min:'3'},{ex:'rdl',min:'3'},{ex:'copenhagen',min:'3'}],
   tip:'Langsam und sauber geht vor schnell. Immer mit der schwächeren Seite beginnen.'},
  {id:'b3',need:'o',name:'Einheit 3: Oberkörper und Rumpf',tag:'Flexibel · ca. 14 min, mit Gummiband ca. 17 min · bis 3× pro Woche',where:'Zu Hause oder am Platz – du brauchst ein festes Geländer und ein Handtuch',
   steps:[{min:'2',nm:'Aufwärmen',ds:'Armkreisen vorwärts und rückwärts, 20 Hampelmänner, 20 s Bärenstand mit Schulter antippen'},{ex:'pushx',min:'3',focus:'explo'},{ex:'pushup',min:'3'},{ex:'row',min:'3'},{ex:'rollout',min:'3'},{ex:'side',min:'2'},{ex:'pallof',min:'3'}],
   tip:'An jedem Tag außer dem Spieltag möglich, auch am Tag vor dem Spiel und am Tag nach einer Beine-Einheit.'}],
  test:{kind:'count',h:'Selbsttest: Kraft- und Stabi‑Check',
   intro:'Ein kurzer Selbsttest für deine Beine, etwa alle 4 bis 6 Wochen. Er dauert 10 Minuten und ist freiwillig. Er zeigt dir zwei Dinge: ob deine Beine mit dem Training stabiler und kräftiger werden und ob eine Seite schwächer ist als die andere.',
   steps:['Stell dein Handy so hin, dass es dich von vorne filmt.','Mach die drei Übungen unten, jeweils erst mit links, dann mit rechts.','Schau dir danach das Video an und zähl nur die sauberen Wiederholungen.','Trag die Zahlen ein und speichere. Dein Trainer sieht sie auch.'],
   fields:[['sd','Step-down','Von der untersten Treppenstufe langsam mit einem Bein runtertippen, 3 s runter. 8 Versuche pro Seite: Wie viele davon waren sauber?',8],['ld','Landung','Einbeinig nach vorne hüpfen und die Landung 3 s ruhig halten. 5 Versuche pro Seite: Wie viele davon waren sauber?',5],['bs','Bulgarischer Split Squat','Hinterer Fuß auf einer Bank oder Stufe, ohne Gewicht, 3 s runter. Wie viele saubere Wiederholungen schaffst du am Stück?',40]],
   rules:['Sauber heißt: Knie bleibt über dem Fuß, Becken bleibt gerade, du wackelst nicht und weichst nicht aus.','Beim Split Squat aufhören, sobald die Technik nachlässt, nicht erst, wenn gar nichts mehr geht.','Jedes Mal gleich testen: gleiche Stufe, gleiche Schuhe, gleicher Boden.'],
   extra:'Ist eine Seite deutlich schlechter, fängst du in den Einheiten jede einbeinige Übung mit dieser Seite an.'}}
};
var ORDER=['basis'];
var LEGACY={e1:'Antritt – Einheit 1',e2:'Antritt – Einheit 2',s1:'Sprint – Einheit 1',s2:'Sprint – Einheit 2',t1:'Stabilität – Einheit 1',t2:'Stabilität – Einheit 2'};
var ALLSESS={}; ORDER.forEach(function(a){AREAS[a].sess.forEach(function(s){ALLSESS[s.id]=s; s.area=a;});});

/* ---------- Fokus Koordination & Verletzungsprophylaxe ---------- */
SK.balance=svg(G+'<rect x="40" y="92" width="56" height="12" rx="6" fill="var(--line)"/>'+
  fig({head:[68,14],neck:[68,24],hip:[68,56],kneeF:[70,76],footF:[70,92],toeF:[80,92],kneeB:[82,70],footB:[94,60],elbF:[86,30],handF:[102,24],elbB:[50,30],handB:[34,24]})+
  '<rect x="186" y="92" width="56" height="12" rx="6" fill="var(--line)"/>'+
  fig({head:[214,14],neck:[214,24],hip:[214,56],kneeF:[216,76],footF:[216,92],toeF:[226,92],kneeB:[228,70],footB:[240,60],elbF:[224,32],handF:[220,16],elbB:[204,32],handB:[208,16]})+
  '<circle cx="214" cy="-4" r="7" fill="none" stroke="'+RED+'" stroke-width="2"/>'+'<path d="M232 0 q 18 18 0 40" stroke="'+RED+'" stroke-width="1.5" fill="none" stroke-dasharray="4 4"/>'+
  T(68,120,'einbeinig auf dem Kissen')+T(214,120,'Ball hochwerfen, fangen')+T(150,40,'Knie leicht')+T(150,54,'gebeugt'),'0 -16 300 141');
SK.ladder=svg(G+'<line x1="40" y1="94" x2="270" y2="94" stroke="var(--line)" stroke-width="3"/><line x1="40" y1="114" x2="270" y2="114" stroke="var(--line)" stroke-width="3"/>'+
  [40,63,86,109,132,155,178,201,224,247,270].map(function(x){return '<line x1="'+x+'" y1="94" x2="'+x+'" y2="114" stroke="var(--line)" stroke-width="3"/>';}).join('')+
  fig({head:[132,12],neck:[132,22],hip:[131,54],kneeB:[132,76],footB:[132,98],toeB:[140,100],kneeF:[154,58],footF:[150,80],toeF:[158,78],elbB:[144,34],handB:[152,24],elbF:[122,38],handF:[116,50]})+
  '<path d="M60 70 h50 m-8 -6 l8 6 l-8 6" stroke="'+RED+'" stroke-width="2" fill="none"/>'+
  T(222,40,'kurze, schnelle Kontakte')+T(222,54,'jedes Feld treffen')+T(60,124,'Start'),'0 -6 300 136');
SK.cutting=svg(G+
  fig({head:[70,22],neck:[72,32],hip:[82,62],kneeF:[64,76],footF:[56,100],toeF:[46,101],kneeB:[96,82],footB:[106,100],toeB:[114,102],elbF:[60,40],handF:[52,54],elbB:[86,40],handB:[94,52]})+
  '<path d="M20 60 h28 m-7 -5 l7 5 l-7 5" stroke="'+RED+'" stroke-width="2" fill="none"/>'+
  fig({head:[206,30],neck:[204,40],hip:[196,70],kneeF:[214,80],footF:[210,101],toeF:[221,102],kneeB:[182,86],footB:[172,100],toeB:[166,102],elbF:[214,52],handF:[224,46],elbB:[194,52],handB:[188,62]})+
  '<path d="M236 92 L 276 52 m-10 0 l10 0 l0 10" stroke="'+RED+'" stroke-width="2" fill="none"/>'+
  T(70,120,'tief abbremsen')+T(214,120,'Knie über dem Fuß')+T(250,30,'45°'));

EX.balance={name:'Gleichgewicht auf einem Bein',typ:'Koordination – Schutz für Sprunggelenk und Knie',
 ziel:'Trainiert die feinen Muskeln und Sensoren rund um Sprunggelenk und Knie. Wer auf einem Bein sicher steht, knickt seltener um und fängt Rempler besser ab.',
 start:'Auf einem Bein stehen, das Standknie leicht gebeugt, das freie Bein locker angewinkelt. Ab Level 2 auf einem dicken Kissen oder einer gefalteten Matte.',
 ablauf:['Gleichgewicht finden, Blick nach vorne.','Becken bleibt waagrecht, das Knie zeigt über die Zehen.','Je nach Level halten, den Ball werfen oder die Augen schließen. Dann Bein wechseln.'],
 cues:['Knie leicht gebeugt','Becken bleibt gerade','Fuß krallt nicht'],
 fehler:['Standknie durchgestreckt','Hüfte kippt zur Seite','Ständig mit dem freien Fuß absetzen'],
 sicher:'Neben einer Wand oder einem Stuhl üben, damit du dich abfangen kannst. Nach einer Verletzung am Sprunggelenk erst mit dem Physio absprechen.',
 stufen:[
  ['Einbeinstand auf festem Boden','3 × 30 s pro Bein, 20 s Pause','Knie leicht gebeugt, ruhiges Becken','Zweimal hintereinander alle Sätze ohne Absetzen'],
  ['Einbeinstand auf einem Kissen','3 × 30 s pro Bein, 20 s Pause','Fuß arbeitet, Knie bleibt über den Zehen','Zweimal hintereinander alle Sätze ohne Absetzen'],
  ['Auf dem Kissen: Ball hochwerfen und fangen','3 × 10 Würfe pro Bein, 30 s Pause','Beim Fangen bleibt das Knie stabil','Zweimal hintereinander alle Würfe ohne Absetzen'],
  ['Auf dem Kissen mit geschlossenen Augen','3 × 20 s pro Bein, 30 s Pause','Kleine Ausgleichsbewegungen, kein Hüpfen','Höchstes Level. Länger halten bis 30 s.']]};
EX.ladder={name:'Koordinationsläufe',typ:'Koordination – schnelle Füße',
 ziel:'Schnelle, genaue Schritte auf engem Raum, wie beim Dribbling oder kurz vor einem Antritt. Der Körper lernt, Füße und Arme sauber abzustimmen.',
 start:'Acht Felder hintereinander markieren, jedes etwa einen Fuß lang: Koordinationsleiter, Linien mit Kreide oder Schuhe und Hütchen. Hinter dem letzten Feld 5 m Platz.',
 ablauf:['Am Anfang der Felder aufstellen, leicht in den Knien, auf den Fußballen.','Das Muster der Stufe durch alle Felder laufen, so schnell, wie es sauber geht.','Locker zurückgehen und neu starten.'],
 cues:['Auf den Fußballen','Arme arbeiten mit','Erst sauber, dann schnell'],
 fehler:['Auf die Füße schauen statt nach vorne','Felder überspringen','Ganz aufrecht und steif laufen'],
 sicher:'Rutschfester Boden, Schuhe mit Grip. Hütchen statt Gegenstände, auf die man treten kann.',
 stufen:[
  ['Vorwärts: jedes Feld ein Kontakt','4 Durchgänge, 30 s Pause','Jedes Feld genau einmal treffen','Zweimal hintereinander alle Durchgänge ohne Fehler'],
  ['Seitwärts: zwei Kontakte pro Feld','4 Durchgänge pro Seite, 30 s Pause','Hüfte zeigt nach vorne, kurze Kontakte','Zweimal hintereinander ohne Fehler'],
  ['Ickey Shuffle: rein, rein, raus im Wechsel','4 Durchgänge, 30 s Pause','Rhythmus bleibt gleich','Zweimal hintereinander ohne Fehler und zügig'],
  ['Ickey Shuffle, danach 5 m Antritt auf Zuruf','4 Durchgänge, 45 s Pause','Ohne Zögern vom Muster in den Antritt','Höchstes Level. Muster wechseln, Tempo halten.']]};
EX.cutting={name:'Abstoppen und Richtungswechsel',typ:'Verletzungsprophylaxe Knie – direkt',
 ziel:'Viele Knieverletzungen passieren ohne Gegnerkontakt, beim schnellen Abstoppen oder Drehen. Hier lernst du, so zu bremsen, dass Hüfte, Knie und Fuß eine Linie bilden.',
 start:'Ebener Rasen, zwei Hütchen im Abstand von 5 m. Für Level 4 braucht es einen Partner, der die Richtung zeigt.',
 ablauf:['Zügig auf das zweite Hütchen zulaufen.','Mit zwei, drei kurzen Schritten abbremsen: tief in die Knie, Hüfte nach hinten.','Je nach Level halten oder kräftig in die neue Richtung abdrücken.'],
 cues:['Knie über dem Fuß','Tief abbremsen','Oberkörper über dem Standbein'],
 fehler:['Knie knickt nach innen','Mit gestrecktem Bein bremsen','Oberkörper fällt zur Seite'],
 sicher:'Nur nach dem Aufwärmen, auf griffigem Boden. Tempo erst steigern, wenn jede Landung sauber ist. Knieschmerzen: aufhören und abklären.',
 stufen:[
  ['5 m anlaufen, abstoppen und 2 s halten','2 × 4, 45 s Pause','Knie über dem Fuß, kein Nachrutschen','Zweimal hintereinander alle Stopps sauber'],
  ['Abstoppen und 45° zur Seite wegdrücken','3 × 4 pro Seite, 45 s Pause','Abdruck kommt aus der Hüfte, Knie bleibt stabil','Zweimal hintereinander sauber'],
  ['Abstoppen und 90° Richtungswechsel','3 × 4 pro Seite, 60 s Pause','Schneller Wechsel ohne Einknicken','Zweimal hintereinander sauber'],
  ['Richtung auf Zeichen: Partner zeigt erst im letzten Moment','3 × 4, 60 s Pause','Reagieren und trotzdem sauber bremsen','Höchstes Level. Anlauf länger und schneller machen.']]};

/* Extra-Workouts: stehen bei den Spielern unten, unabhängig von Fokus und Empfehlung.
   Ersetzen den früheren dritten Fokus „Weiteres“. */
AREAS.basis.sess.push(
  {id:'x_koord',extra:true,need:'y',lab:'Extra',name:'Koordination und Stabilität',where:'Rasen, Halle oder Flur, 4 Hütchen oder Schuhe als Markierung',
   tip:'Schnelle Füße, sicheres Abstoppen und Gleichgewicht schützen Knie und Sprunggelenk. Nicht am Tag vor dem Spiel.',
   steps:[{min:'2',nm:'Aufwärmen',ds:'2 min locker traben, 10 Hampelmänner, 10 Ausfallschritte'},{ex:'ladder',min:'3'},{ex:'cutting',min:'3'},{ex:'balance',min:'3'},{ex:'bear',min:'2'}]},
  {id:'x_dehnen',extra:true,need:'o',lab:'Extra',name:'Dehnen',where:'Zu Hause auf einer Matte oder einem Handtuch',
   tip:'Ruhig atmen und nie in den Schmerz dehnen. Ein leichtes Ziehen ist genau richtig. Am besten nach dem Training oder abends.',
   steps:[
    {min:'1',nm:'Vorderer Oberschenkel',ds:'Im Stand einen Fuß zum Po ziehen, Knie zeigen nach unten, Hüfte leicht nach vorn. 30 s pro Bein.'},
    {min:'1',nm:'Hinterer Oberschenkel',ds:'Ein Bein gestreckt auf die Ferse stellen, Zehen zu dir, mit geradem Rücken nach vorn beugen. 30 s pro Bein.'},
    {min:'1',nm:'Hüftbeuger',ds:'Halber Kniestand wie beim Antrag. Po anspannen und die Hüfte langsam nach vorn schieben. 30 s pro Seite.'},
    {min:'1',nm:'Wade',ds:'Hände an die Wand, ein Bein lang nach hinten, Ferse bleibt am Boden. 30 s pro Bein.'},
    {min:'1',nm:'Innenseite Oberschenkel',ds:'Im Sitzen die Fußsohlen zusammen, Knie sinken lassen, Ellbogen drücken leicht. 60 s.'},
    {min:'1',nm:'Po',ds:'Auf dem Rücken liegen, einen Fuß auf das andere Knie legen und das untere Bein zu dir ziehen. 30 s pro Seite.'}]},
  {id:'x_regen',extra:true,need:'o',lab:'Extra',name:'Regeneration',where:'Zu Hause oder am Platz, eine Matte',
   tip:'Für den Tag nach dem Spiel oder nach einer harten Einheit. Alles locker, nichts darf anstrengen.',
   steps:[
    {min:'5',nm:'Locker bewegen',ds:'5 min ganz locker traben, Rad fahren oder zügig gehen. Du kannst dich dabei unterhalten.'},
    {min:'2',nm:'Hüfte kreisen',ds:'Im Stand mit einem Knie große Kreise nach außen und nach innen malen. 10 pro Richtung und Bein.'},
    {min:'2',nm:'Katze und Kuh',ds:'Im Vierfüßlerstand den Rücken langsam rund machen und dann ins Hohlkreuz sinken lassen. 10 ruhige Wiederholungen.'},
    {min:'2',nm:'Weltbeste Dehnung',ds:'Großer Ausfallschritt, Hand innen neben den Fuß, dann den Arm zur Decke aufdrehen. 5 pro Seite, langsam.'},
    {min:'2',nm:'Ruhig atmen',ds:'Auf den Rücken legen, Beine angewinkelt. 4 s durch die Nase ein, 6 s durch den Mund aus. 2 min.'}]},
  {id:'x_tabata',extra:true,need:'o',lab:'Tabata',active:false,name:'Tabata Rumpf-Power',where:'Zu Hause, eine Matte',
   tip:'20 Sekunden so viele saubere Wiederholungen wie möglich, dann 10 Sekunden Pause. Die App zählt mit und piept.',
   tb:{work:20,rest:10,rounds:4,pause:30},
   steps:[{min:'2',nm:'Aufwärmen',ds:'Armkreisen, 20 Hampelmänner, 10 Kniebeugen'},{ex:'pushup',min:'3'},{ex:'bear',min:'3'},{ex:'side',min:'3'}]}
);
