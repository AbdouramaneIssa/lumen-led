// Vraies captures du site, à 2x, pour la scène « Boutique »
const {chromium}=require('playwright'),fs=require('fs'),P=__dirname+'/public/';
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1440,height:974},deviceScaleFactor:2,reducedMotion:'reduce'});
await p.goto('file://'+__dirname+'/../index.html');await p.evaluate(()=>document.fonts.ready);await p.addStyleTag({content:'.wa{display:none!important}'});await p.waitForTimeout(500);
await p.locator('header').screenshot({path:P+'entete.png'});
const y=await p.evaluate(()=>document.querySelector('#new').offsetTop-100);
await p.evaluate(y=>scrollTo(0,y),y);await p.waitForTimeout(200);
const r=await p.locator('[data-g=new] [data-add="2"]').boundingBox(),d=await p.evaluate(()=>scrollY);
await p.click('[data-g=new] [data-add="2"]');await p.waitForTimeout(400);await p.screenshot({path:P+'apres.png'});
await p.evaluate(()=>{document.querySelector('header').style.position='relative';document.querySelector('#n').textContent='0';document.querySelector('#toast').remove();scrollTo(0,0)});
await p.screenshot({path:P+'page.png',fullPage:true,clip:{x:0,y:0,width:1440,height:Math.ceil(d+974)}});
fs.writeFileSync(__dirname+'/src/prises.json',JSON.stringify({hauteur:d+974,defile:d,bouton:[r.x+r.width/2,r.y+r.height/2]}));console.log(d,r);await b.close()})()
