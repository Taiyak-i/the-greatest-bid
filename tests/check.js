/* Checks the catalog and the price options. Run: node tests/check.js */
const fs=require('fs'),path=require('path'),vm=require('vm');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const {lots,icons,fmt,choices}=vm.runInNewContext(
  'const rnd=(a,b)=>a+Math.random()*(b-a);'+read('data/lots.js')+read('data/icons.js')+read('js/prices.js')+';({lots:LOT_DATA,icons:ICON_DATA,fmt,choices})');
const errors=[],names=new Set(icons.map(i=>i.name)),ids=new Set(),count={};
const mats=new Set(read('js/stage.js').match(/COLORS=\{(.*?)\}/)[1].match(/\b[a-z](?=:)/g));
for(const l of lots){
  const bad=m=>errors.push(`${l.id} ${l.name}: ${m}`),start=parseInt(l.era);
  for(const k of ['id','era','year','price','icon','mat','name','desc','note'])if(!l[k])bad(`missing ${k}`);
  if(ids.has(l.id))bad('duplicate id');ids.add(l.id);
  if(l.year<start||l.year>start+9)bad(`year ${l.year} is outside its era`);
  if(!names.has(l.icon))bad(`unknown icon ${l.icon}`);
  if(!mats.has(l.mat))bad(`unknown color ${l.mat}`);
  if(/\$|£|¢/.test(l.desc||''))bad('description gives away a price');
  for(let i=0;i<40;i++){const c=choices(l.price);if(!c.includes(l.price)||new Set(c.map(fmt)).size!==4){bad(`bad options ${c}`);break}}
  count[l.era]=(count[l.era]||0)+1;
}
for(const[e,n]of Object.entries(count))if(n<100)errors.push(`${e} has only ${n} lots`);
if(errors.length){console.error(errors.join('\n'));process.exit(1)}
console.log(`OK: ${lots.length} lots`,count);
