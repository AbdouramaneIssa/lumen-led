// Bande-son synthétisée avec le moteur du skill animation-studio (MIT). MOTEUR = chemin du dossier « engine ».
const M=process.env.MOTEUR,{SR,Bus,reverb}=require(M+'/audio/dsp'),I=require(M+'/audio/instruments'),X=require(M+'/audio/mix'),{m,mtof}=require(M+'/music');
const D=20,n=D*SR,b=()=>new Bus(n),F=f=>f/30,dr=b(),ba=b(),pad=b(),le=b(),fx=b(),ve=b(),kicks=[];
const ac=[[2,4,['A3','C4','E4','G4'],'A1'],[4,6,['F3','A3','C4','E4'],'F1'],[6,8,['C4','E4','G4','B4'],'C2'],[8,10,['G3','B3','D4','E4'],'G1'],[10,12,['A3','C4','E4','G4'],'A1'],[12,14,['F3','A3','C4','E4'],'F1'],[14,15,['G3','B3','D4','G4'],'G1'],[15,19.4,['C4','E4','G4','B4'],'C2']];
for(const[t,e,ns,r]of ac){for(const k of ns){const{L,R}=I.padNote(m(k),e-t,{cutoff:1500,attack:.12,release:1});pad.addStereo(L,R,t,.085)}
 for(let q=t;q<Math.min(e,15);q+=.5)ba.addMono(I.bass(m(r)+12,.36,{sub:.8}),q,q<5?.28:.45)}
// lampe qui descend, puis interrupteur
fx.addMono(I.noiseSweep(1.3,2600,300,{pink:true}),.05,.12);fx.addMono(I.tvClick(),F(60),.6);fx.addMono(I.woodTick(.8),F(60),.4);fx.addMono(I.subBoom(1.2,80,36),F(62),.4);
// rythme de la gamme à la fin de la boutique
for(let t=5;t<15;t+=.5){dr.addMono(I.kick(),t,.7);kicks.push(t);dr.addMono(I.hat(false,11),t+.25,.13,.3);if((t*2)%2===1)dr.addMono(I.clap(),t,.28)}
for(let t=5;t<15;t+=.25)dr.addMono(I.shaker(t%1?.5:.9),t,.09,-.3);
// une note par produit qui s'allume
['A4','C5','E5','G5','B5','E6'].forEach((k,i)=>{const t=F(165+i*15),x=I.marimba(m(k));le.addMono(x,t,.42,-.5+i*.2);ve.addMono(x,t,.22);fx.addMono(I.tvClick(),t,.16)});
// mélodie de la boutique
[['E5',9.5],['G5',10],['B5',10.5],['A5',11],['E5',11.5],['C5',12],['E5',12.5],['A5',13],['G5',14]].forEach(([k,t])=>{const x=I.pluck(m(k));le.addMono(x,t,.26,.2);ve.addMono(x,t,.16)});
fx.addMono(I.noiseSweep(.7,400,4000,{pink:true}),8.75,.16);fx.addMono(I.pop(1500),F(270+135),.5);le.addMono(I.bell(mtof(m('E6')),.6),F(270+139),.14);
// signature
fx.addMono(I.noiseSweep(.55,300,6000,{pink:true}),14.95,.26);dr.addMono(I.crash(3),15.45,.26);fx.addMono(I.subBoom(1.8,72,32),15.45,.5);fx.addMono(I.tvClick(),F(510),.5);
['C5','E5','G5','B5','E6'].forEach((k,i)=>{const x=I.musicBox(m(k));le.addMono(x,F(506+i*3),.24,-.2+i*.1);ve.addMono(x,F(506+i*3),.25)});
X.sidechain([pad,ba],kicks,{depth:.4});
const mix=X.mixdown({dr,ba,pad,le,fx,ve:reverb(ve,{room:.75,damp:.4})},{dr:.85,ba:.8,pad:1,le:1,fx:.9,ve:.45});
X.highpass(mix,28);X.fadeOut(mix,18.6,20);const r=X.master(mix,.8,undefined,{lufs:-14});X.writeWav(__dirname+'/public/musique.wav',mix);console.log('LUFS',r.lufs);
