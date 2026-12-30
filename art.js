/* Dessins partagés par le site et par le film (dossier video). La classe « li » marque la lumière. */
const LumenArt=(()=>{
/* Illustrations. Chaque luminaire est dessiné dans un carré 200x200. */
const glow=(x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="url(#glow)" class="li"/>`;
const R=(x,y,w,h,f,r=0,e='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${e}/>`;
const P=(d,f,e='')=>`<path d="${d}" fill="${f}"${f==='url(#beam)'?' class="li"':''} ${e}/>`;
const sw=(g,d)=>`<g class="sw" style="--d:${d}s">${g}</g>`; // suspension qui se balance
const line=(d,c,w=2)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const at=(x,y,s,g)=>`<g transform="translate(${x} ${y}) scale(${s})">${g}</g>`;
const L={
dome:(c='or')=>P('M45 118 0 200H200L155 118Z','url(#beam)')+line('M100-200V66','#edf0f3',2.500)+R(92,58,16,14,'#edf0f3',3)+P('M38 120a62 52 0 0 1 124 0Z',`url(#${c})`)+`<ellipse cx="100" cy="120" rx="62" ry="9" fill="#fff"/>`+glow(100,124,52),
globe:()=>line('M100-200V50','#edf0f3',2.500)+R(90,46,20,14,'url(#or)',3)+glow(100,104,92)+`<circle cx="100" cy="104" r="46" fill="url(#wh)"/><path d="M68 90a36 36 0 0 1 24-20" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`,
cage:()=>line('M100-200V46','#edf0f3',2.500)+glow(100,112,70)+`<circle cx="100" cy="108" r="17" fill="#fff"/>`+R(93,76,14,18,'url(#or)',2)+line('M88 48h24L156 108 124 156H76L44 108ZM88 48 76 156M112 48l12 108M44 108H156','#ff390c',4),
bulb:()=>glow(100,82,96)+P('M100 26c-32 0-54 24-54 53 0 22 13 34 22 46 5 7 6 12 6 18h52c0-6 1-11 6-18 9-12 22-24 22-46 0-29-22-53-54-53Z','url(#wh)')+line('M84 138 78 90l11 9 11-9 11 9 11-9-6 48','#ff390c',3.500)+P('M76 146h48v22l-9 14H85l-9-14Z','url(#nv)')+line('M75 154h50M75 163h50M78 172h44','#9fb0cc',2.500),
tube:()=>[[-30,0],[14,1]].map(([y,k])=>`<g transform="rotate(-24 100 100) translate(0 ${y})">${glow(100,100,86)}${R(14,91,172,18,'url(#wh)',9)}${R(10,90,18,20,k?'url(#or)':'url(#nv)',3)}${R(172,90,18,20,k?'url(#or)':'url(#nv)',3)}</g>`).join(''),
strip:()=>glow(100,100,100)+[74,54,34].map((r,i)=>`<ellipse cx="100" cy="${106-i*3}" rx="${r}" ry="${r*.62}" fill="none" stroke="${i%2?'#edf0f3':'#fff'}" stroke-width="13"/><ellipse cx="100" cy="${106-i*3}" rx="${r}" ry="${r*.62}" fill="none" stroke="#ff390c" stroke-width="5" stroke-dasharray="6 9"/>`).join('')+line('M172 112q14 26 28 30','#fff',12),
panel:()=>glow(100,100,108)+P('M48 40 162 26v138L48 172Z','url(#wh)')+P('M58 51 152 39v114L58 161Z','#fff')+P('M48 40 40 46v132l8-6Z','#8fa0ba'),
ceil:()=>glow(100,108,104)+`<ellipse cx="100" cy="92" rx="72" ry="44" fill="url(#nv)"/><path d="M28 92v14a72 44 0 0 0 144 0V92Z" fill="url(#nv)"/><ellipse cx="100" cy="107" rx="64" ry="36" fill="#fff"/>`,
spot:()=>glow(100,104,96)+`<circle cx="100" cy="100" r="62" fill="url(#wh)"/><circle cx="100" cy="100" r="49" fill="url(#nv)"/><circle cx="105" cy="105" r="35" fill="url(#or)"/><circle cx="107" cy="107" r="25" fill="#fff"/>`+glow(107,107,44),
wall:()=>P('M76 70 40-20H160L124 70Z','url(#beam)','transform="matrix(1 0 0 -1 0 50)"')+P('M76 136 36 210H164L124 136Z','url(#beam)')+R(74,62,52,78,'url(#or)',5)+R(80,60,40,5,'#fff',2)+R(80,137,40,5,'#fff',2)+glow(100,60,34)+glow(100,142,34),
bollard:()=>P('M0 182h200v60H0Z','#001a4d')+`<ellipse cx="100" cy="182" rx="80" ry="12" fill="#fff" opacity=".35"/>`+glow(100,66,78)+R(86,46,28,138,'url(#wh)',3)+R(82,38,36,12,'url(#or)',4)+R(86,52,28,26,'#fff')+R(78,180,44,6,'url(#or)',2),
table:()=>glow(100,82,92)+P('M66 40h68l24 62H42Z','url(#or)')+`<ellipse cx="100" cy="102" rx="58" ry="7" fill="#fff"/>`+R(96,104,8,60,'#edf0f3')+`<ellipse cx="100" cy="168" rx="34" ry="8" fill="url(#wh)"/>`,
mush:()=>glow(100,96,86)+P('M34 96C36 30 164 30 166 96Z','url(#or)')+P('M46 97H154L112 116H88Z','#fff')+R(90,108,20,54,'url(#wh)')+`<ellipse cx="100" cy="166" rx="38" ry="9" fill="url(#wh)"/>`,
floor:()=>glow(100,56,72)+line('M100 74V120M100 118 62 194M100 118l38 76M100 118l8 78','#ff390c',5)+P('M74 24h52l14 50H60Z','url(#wh)')};
const svg=(b,w=200,h=200,g='')=>`<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${R(0,0,w,h,`url(#${b})`)}${g}</svg>`;
const lamp=(k,b)=>svg(b,200,200,at(18,18,.82,L[k]()));
const sofa=(x,y,s)=>at(x,y,s,R(0,0,200,60,'#1f45e4',14)+R(-14,24,34,56,'#3d61f2',10)+R(180,24,34,56,'#3d61f2',10)+R(18,42,164,34,'#3d61f2',8)+R(40,14,40,34,'#ff390c',5)+R(0,78,8,12,'#001a4d')+R(192,78,8,12,'#001a4d'));
const plant=(x,y,s)=>at(x,y,s,line('M20 60Q18 20 2 4M20 60Q22 14 24-10M20 60Q26 24 46 8M20 60Q8 40-10 34M20 60q16-20 30-20','#6f8df5',6)+P('M4 58h32l-5 40H9Z','url(#wh)'));
const S={
heroA:()=>svg('bgn',900,520,R(0,440,900,80,'#00143c')+P('M620 0h210v440H620Z','#1f45e4','opacity=".35"')+line('M725 0V440M620 210H830','#002366',8)+at(420,60,1.300,sw(L.dome(),.15))+at(650,-10,1.100,sw(L.globe(),.35))+at(330,-40,.8,sw(L.dome('wh'),0))+`<ellipse cx="620" cy="446" rx="250" ry="20" fill="#fff" opacity=".18"/>`+R(420,416,400,16,'url(#wh)',5)+P('M470 432h14l-14 88h-12ZM756 432h14l12 88h-12Z','#bcc6d4')+plant(590,320,.98)),
heroB:()=>svg('bgn',900,520,`<circle cx="180" cy="90" r="34" fill="#edf0f3"/>`+R(560,90,340,360,'#edf0f3')+P('M530 90 900 56v44H530Z','#ff390c')+R(765,220,100,230,'url(#nv)',3)+R(778,240,30,190,'#3d61f2',2)+at(570,150,.9,L.wall())+R(0,450,900,70,'#00143c')+[350,455].map((x,i)=>at(x,290-i*8,.9,L.bollard().replace(/<path d="M0 182[^>]*>/,''))).join('')).replace("xMidYMid","xMaxYMid"),
stock:()=>svg('bgn',430,240,[0,1,2].map(r=>[0,1,2,3,4].map(c=>R(12+c*84,8+r*76,70,56,['url(#or)','url(#wh)','#1f45e4'][(r+c)%3],4)+R(40+c*84,8+r*76,14,20,'#fff','0','opacity=".45"')).join('')+R(0,64+r*76,430,7,'#6f8df5')).join('')),
pro:()=>svg('bgb',430,240,R(0,0,430,24,'#002366')+line('M20 34H410','#edf0f3',5)+[70,210,340].map((x,i)=>at(x-44,28,.9,`<g transform="rotate(${[14,0,-14][i]} 100 0)">${P('M84 70 20 220H180L116 70Z','url(#beam)')}${R(78,10,44,62,'url(#nv)',6)}${R(82,68,36,6,'#fff',2)}</g>`)).join('')),
shelf:()=>svg('bgn',700,440,[40,170,300].map((y,i)=>R(70,y,560,118,'#0b3a94')+P(`M70 ${y}h560l-40 100H110Z`,'url(#beam)')+R(70,y,560,7,'#fff',3)+R(60,y+116,580,12,'url(#wh)',2)).join('')+[[140,84,.75,'mush'],[410,216,.72,'table']].map(([x,y,s,k])=>at(x,y-65,s,L[k]())).join('')+plant(490,72,.86)+R(150,236,24,50,'#ff390c')+R(178,226,18,60,'#edf0f3')+R(200,240,28,46,'#6f8df5')+`<circle cx="230" cy="380" r="36" fill="url(#wh)"/>`+R(420,366,110,50,'url(#or)',6)),
office:()=>svg('bgb',430,240,[30,240].map(x=>P(`M${x} 20h160l-20 34H${x+20}Z`,'#fff')+P(`M${x+20} 54h120l50 190H${x-30}Z`,'url(#beam)')).join('')+R(60,160,310,10,'url(#wh)',2)+R(130,106,80,52,'#002366',4)+R(250,106,80,52,'#002366',4)),
salon:()=>svg('bgn',430,240,P('M0 14H430L390 120H40Z','url(#beam)')+R(0,8,430,7,'#fff')+sofa(120,130,.95)+at(320,56,.85,L.floor())+R(0,214,430,30,'#00143c')),
shop:()=>svg('bgb',700,480,R(0,400,700,80,'#002366')+[60,220,400,540].map((x,i)=>at(x-40,[40,110,20,90][i],.95,L[['globe','dome','cage','globe'][i]]())).join('')+R(160,330,380,80,'url(#wh)',4)+R(160,330,380,12,'#ff390c',3)),
cuisine:()=>svg('bgn',200,260,at(20,20,.8,L.cage())+R(0,190,200,12,'url(#wh)')+R(0,202,200,58,'#1f45e4')+line('M66 202v58M133 202v58','#002366',3)+P('M140 172h34l-4 18h-26Z','#ff390c')),
salonp:()=>svg('bgb',200,260,at(20,-10,.8,L.globe())+sofa(30,165,.7).replaceAll('#1f45e4','#002366').replaceAll('#3d61f2','#0b3a94')+R(0,228,200,32,'#001a4d')),
chambre:()=>svg('bgn',200,260,at(-22,60,.62,L.table())+R(10,164,64,96,'#1f45e4',3)+R(84,120,130,100,'#ff390c',10)+R(92,164,120,40,'#fff',10)+R(84,186,130,74,'#edf0f3',8)),
exte:()=>svg('bgl',200,260,R(96,70,84,170,'url(#nv)',2)+R(160,150,6,26,'#ff390c',2)+R(0,0,80,260,'#002366')+at(-22,40,.62,L.wall())+R(0,240,200,20,'#00143c')),
bureau:()=>svg('bgb',200,260,at(76,90,.6,L.table())+R(20,130,72,54,'#002366',4)+R(50,184,12,8,'#002366')+R(0,190,200,10,'url(#wh)')+R(14,200,8,60,'#bcc6d4')+R(178,200,8,60,'#bcc6d4')),
bain:()=>svg('bgn',200,260,glow(100,90,110)+`<circle cx="100" cy="92" r="58" fill="#fff"/><circle cx="100" cy="92" r="50" fill="#6f8df5"/><path d="M70 104 118 56M84 118l34-34" stroke="#fff" stroke-width="5" opacity=".6"/>`+R(20,186,160,14,'url(#wh)',6)+R(32,200,136,60,'#ff390c'))};
const art=(k,b)=>S[k]?S[k]():lamp(k,b);
return {glow,R,P,line,at,L,S,svg,lamp,sofa,plant,art};
})();
if(typeof module!=='undefined')module.exports=LumenArt;
