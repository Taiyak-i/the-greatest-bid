const $=id=>document.getElementById(id);
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const rnd=(a,b)=>a+Math.random()*(b-a);
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};

/* ---------- saved settings ---------- */
const KEY='the-greatest-bid-v1',OLD_KEY='what-am-i-bid-v1'; /* the game's first name: keeps earlier best scores */
let saved={len:10,clock:true,music:true,fx:true,best:{},seen:[]};
try{saved={...saved,...JSON.parse(localStorage.getItem(KEY)||localStorage.getItem(OLD_KEY)||'{}')}}catch{}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(saved))}catch{}};

