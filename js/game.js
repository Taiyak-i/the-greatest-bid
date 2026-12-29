/* ---------- the game ---------- */
const MODES=[
  {id:'1850s',c:'#e6b14a',icon:'gold-nuggets',t:'Gold Rush eggs, clipper ships and Barnum'},
  {id:'1900s',c:'#8fc7a4',icon:'biplane',t:'Wright flyers, teddy bears and Tiffany lamps'},
  {id:'1950s',c:'#6fd0cf',icon:'jeep',t:'Tailfins, Elvis and a uranium toy set'},
  {id:'2000s',c:'#c3c6f2',icon:'headphones',t:'iPods, eBay oddities and gold sundaes'},
  {id:'2020s',c:'#ff8d78',icon:'rocket',t:'Dinosaurs, NFTs and a taped banana'},
  {id:'All eras',c:'#fffaf0',icon:'hourglass',t:'Two centuries, shuffled. Watch the date.'}];
const LOTS=LOT_DATA,byId=Object.fromEntries(LOTS.map(l=>[l.id,l]));
let G=null,run=0,clockId=0;
const LIMIT=25;
const views=v=>{for(const id of['home','sale','end'])$(id).hidden=id!==v;Stage.layout()};

function home(){
  run++;clearInterval(clockId);G=null;views('home');Stage.house(1);Stage.light(false);Stage.curtain(false);Snd.mood('idle');
  $('modes').innerHTML=MODES.map(m=>{const n=m.id==='All eras'?LOTS.length:LOTS.filter(l=>l.era===m.id).length,b=saved.best[m.id];
    return `<button class="mode" data-m="${m.id}" style="--c:${m.c}"><svg viewBox="0 0 512 512" aria-hidden="true"><path fill="#2a070d" d="${iconPath[m.icon]}"/></svg><span class="num">${m.id}</span><small>${m.t}<b>${b?`Best: ${b} points`:`${n} lots`}</b></small></button>`}).join('');
  opts();
}
function opts(){
  for(const b of $('len').querySelectorAll('button'))b.setAttribute('aria-pressed',+b.dataset.v===saved.len);
  for(const k of['clock','music','fx'])$(k).setAttribute('aria-pressed',saved[k]);
  const off=!saved.music&&!saved.fx;$('mute').textContent=off?'Unmute':'Mute';
}
function pick(mode){
  /* unseen lots first, so nothing repeats until an era runs out */
  const seen=new Set(saved.seen),deal=era=>{const a=LOTS.filter(l=>l.era===era);return[...shuffle(a.filter(l=>!seen.has(l.id))),...shuffle(a.filter(l=>seen.has(l.id)))]};
  if(mode!=='All eras'){const d=deal(mode);return(saved.len?d.slice(0,saved.len):d).map(l=>l.id)}
  if(!saved.len)return shuffle([...LOTS]).map(l=>l.id);
  const decks=shuffle(MODES.slice(0,5).map(m=>deal(m.id))),out=[];
  for(let i=0;out.length<saved.len;i++)out.push(decks[i%5][Math.floor(i/5)].id);
  return shuffle(out);
}
function begin(mode){Snd.start();G={mode,ids:pick(mode),i:0,score:0,streak:0,log:[]};views('sale');Stage.house(0);lot()}

async function lot(){
  const me=++run,l=byId[G.ids[G.i]],ok=()=>me===run;clearInterval(clockId);
  $('lotNo').textContent=`Lot ${G.i+1} of ${G.ids.length}`;$('score').textContent=G.score.toLocaleString();
  $('streak').textContent=G.streak>1?`${G.streak} in a row`:'';
  $('res').hidden=$('bid').hidden=true;$('paddles').innerHTML='';$('paddles').className='';$('when').textContent='';$('name').textContent='';$('desc').textContent='';
  Snd.mood('dark');
  const closing=Stage.curtain(false);Stage.light(false);await closing;if(!ok())return;
  /* size the stage for the full question now, so nothing jumps when the light comes on */
  $('when').textContent=l.year;$('name').textContent=l.name;$('desc').textContent=l.desc;$('bid').hidden=false;$('paddles').innerHTML='<button class="pad">$1</button>'.repeat(4);
  const need=$('panel').offsetHeight;$('when').textContent=$('desc').textContent=$('paddles').innerHTML='';$('bid').hidden=true;
  Stage.show(l);Stage.hold(need);$('name').textContent=G.i?'The next lot, please':'Quiet in the room, please';
  await wait(350);if(!ok())return;
  Snd.curtain();Stage.curtain(true);await wait(calm?500:1750);if(!ok())return;
  $('name').textContent='What do we have here…';Snd.roll();
  await wait(1250);if(!ok())return;
  /* leave a beat of silence, then the light */
  Snd.mood('hush');Snd.spot();Stage.light(true);
  await wait(420);if(!ok())return;
  Snd.sting();$('when').textContent=l.year;$('name').textContent=l.name;$('desc').textContent=l.desc;Stage.layout();
  if(!saved.seen.includes(l.id)){saved.seen.push(l.id);save()}
  await wait(1500);if(!ok())return;
  const ch=choices(l.price);
  $('paddles').innerHTML=ch.map((p,i)=>`<button class="pad" style="animation-delay:${i*80}ms" data-i="${i}">${fmt(p)}</button>`).join('');
  ch.forEach((_,i)=>Snd.paddle(i));$('bid').hidden=false;$('tl').hidden=!saved.clock;$('call').textContent='Place your bids!';
  Stage.layout();Snd.mood('bid');
  G.live={ch,l,t:performance.now()};
  if(saved.clock){let said=0;const bar=$('tl').firstElementChild;bar.style.transform='';
    clockId=setInterval(()=>{const left=LIMIT-(performance.now()-G.live.t)/1000;bar.style.transform=`scaleX(${Math.max(0,left/LIMIT)})`;
      if(left<7&&!said){said=1;$('call').textContent='Going once…';Snd.mood('hurry');Snd.tick()}
      if(left<3.5&&said<2){said=2;$('call').textContent='Going twice…';Snd.tick()}
      if(left<=0)answer(-1)},100)}
}
function answer(i){
  if(!G?.live)return;const{ch,l,t}=G.live;G.live=null;clearInterval(clockId);
  const right=ch[i]===l.price,left=saved.clock?Math.max(0,1-(performance.now()-t)/1000/LIMIT):0;
  let pts=0;if(right){G.streak++;pts=100+Math.round(left*50)+Math.min(50,(G.streak-1)*10);G.score+=pts}else G.streak=0;
  G.log.push({id:l.id,right,said:i<0?null:ch[i]});
  $('paddles').className='done';[...$('paddles').children].forEach((b,k)=>{b.disabled=true;b.style.animation='none';if(ch[k]===l.price)b.classList.add('right');else if(k===i)b.classList.add('wrong')});
  $('bid').hidden=true;Snd.gavel();Snd.mood('hush');setTimeout(()=>{if(G&&!G.live)Snd.mood('idle')},2600);
  if(right){Snd.win();Stage.cheer()}else Snd.lose();
  $('resH').textContent=`${right?`Sold! ${pts} points.`:i<0?'Gone! No bid.':'Not quite.'} It was ${l.about?'about ':''}${fmt(l.price)} in ${l.year}.`;
  $('resNow').textContent=today(l);$('resNote').textContent=l.note;
  $('next').textContent=G.i+1<G.ids.length?'Next lot':'End the sale';$('res').hidden=false;
  $('score').textContent=G.score.toLocaleString();$('streak').textContent=G.streak>1?`${G.streak} in a row`:'';
  Stage.layout();$('next').focus({preventScroll:true});
}
function next(){if(!G||G.live||$('res').hidden)return;G.i++;G.i<G.ids.length?lot():finish()}
function finish(){
  run++;const n=G.log.length,r=G.log.filter(x=>x.right).length,q=r/n,mode=G.mode;
  const rank=q===1?'Master auctioneer':q>=.8?'Star appraiser':q>=.6?'Shrewd bidder':q>=.4?'Keen browser':'Just here for the snacks';
  const old=saved.best[mode]||0;if(G.score>old){saved.best[mode]=G.score;save()}
  $('rank').textContent=rank;$('endSum').textContent=`${r} of ${n} right in ${mode==='All eras'?'all eras':`the ${mode}`}, for ${G.score.toLocaleString()} points.${G.score>old&&old?' A new best!':''}`;
  $('log').innerHTML=G.log.map(x=>{const l=byId[x.id];return `<li class="${x.right?'yes':'no'}"><span>${l.year}</span><span>${l.name}${x.right?'':`<small>${x.said?`You said ${fmt(x.said)}`:'No bid'}</small>`}</span><span class="num">${fmt(l.price)}</span></li>`}).join('');
  views('end');$('end').scrollTop=0;Stage.curtain(false);Stage.light(false);Stage.house(1);Snd.mood('idle');if(q>=.6)Snd.win();
}

$('modes').onclick=e=>{const b=e.target.closest('.mode');if(b)begin(b.dataset.m)};
$('len').onclick=e=>{const b=e.target.closest('button');if(b){saved.len=+b.dataset.v;save();opts()}};
for(const k of['clock','music','fx'])$(k).onclick=()=>{saved[k]=!saved[k];save();opts();if(k!=='clock'){Snd.start();Snd.levels()}};
$('mute').onclick=()=>{const v=!saved.music&&!saved.fx;saved.music=saved.fx=v;save();opts();Snd.start();Snd.levels()};
$('paddles').onclick=e=>{const b=e.target.closest('.pad');if(b)answer(+b.dataset.i)};
$('next').onclick=next;$('quit').onclick=()=>G?.log.length?finish():home();$('back').onclick=home;$('again').onclick=()=>begin(G.mode);
addEventListener('keydown',e=>{if(G?.live&&'1234'.includes(e.key))answer(+e.key-1)});
addEventListener('pointerdown',()=>{if(G)Snd.start()});

/* ---------- start ---------- */
for(const i of ICON_DATA)iconPath[i.name]=i.d;
$('aboutTxt').textContent=`The catalog holds ${LOTS.length} lots: ${MODES.slice(0,5).map(m=>`${LOTS.filter(l=>l.era===m.id).length} from the ${m.id}`).join(', ')}.`;
Stage.start();
home();
