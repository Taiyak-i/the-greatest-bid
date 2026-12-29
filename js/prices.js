/* ---------- prices ---------- */
const trim=(n,d)=>String(+n.toFixed(d));
function fmt(p){
  if(p<1){const c=Math.round(p*1000)/10;return c%1===.5?`${Math.floor(c)}½¢`:`${Math.round(c)}¢`}
  if(p>=1e9)return `$${trim(p/1e9,2)} billion`;
  if(p>=1e6)return `$${trim(p/1e6,2)} million`;
  return '$'+p.toLocaleString('en-US',p%1?{minimumFractionDigits:2,maximumFractionDigits:2}:{maximumFractionDigits:0});
}
const CENTS=[1,2,3,4,5,6,8,10,12.5,15,18,20,25,30,35,40,45,50,60,65,75,80,90];
/* Round a decoy so it looks as precise as the real price does */
function like(p,x){
  if(p<1){
    if(x>.95)return Math.max(1,Math.round(x*4)/4);
    const whole=Math.round(p*100);
    if(whole>12&&whole%5&&p!==.125)return Math.round(x*100)/100;
    return CENTS.reduce((a,b)=>Math.abs(b/100-x)<Math.abs(a/100-x)?b:a)/100;
  }
  if(p<100&&x<.95)return CENTS.reduce((a,b)=>Math.abs(b/100-x)<Math.abs(a/100-x)?b:a)/100;
  if(p<=5&&p%1===0&&x<5)return Math.round(x*4)/4;
  const unit=p>=1e9?1e7:p>=1e6?1e4:p%1?.01:1;
  const n=Math.round(p/unit),s=String(n);
  if(unit===.01&&/(9[0-9])$/.test(s))return Math.max(1,Math.round(x))-1+(n%100)/100||x;
  if(p===99)return Math.max(1,Math.round(x/10))*10-1;
  if(unit===1&&n>=99&&/99$/.test(s))return Math.max(1,Math.round(x/(n>999?100:50)))*(n>999?100:50)-1;
  const sig=s.replace(/0+$/,'').length,len=String(Math.max(1,Math.round(x/unit))).length;
  let step=10**Math.max(0,len-Math.max(sig,2));
  const last=+s.replace(/0+$/,'').slice(-1);
  if((sig===1||last===5)&&len>1)step*=5;
  return Math.max(1,Math.round(x/unit/step))*step*unit;
}
function choices(p){
  for(let t=0;t<200;t++){
    const k=Math.random()*4|0,out=[p];let lo=p,hi=p;
    for(let i=0;i<k;i++){lo/=rnd(1.4,2.3);out.push(like(p,lo))}
    for(let i=k;i<3;i++){hi*=rnd(1.4,2.3);out.push(like(p,hi))}
    out.sort((a,b)=>a-b);
    if(out[0]>0&&new Set(out.map(fmt)).size===4&&out.every((v,i)=>!i||v/out[i-1]>1.18))return out;
  }
  return [p,p*2,p*3,p*5]; /* a one-cent item has nothing below it */
}
/* Consumer price index, 1982-84 = 100; decades used by the game only */
const CPI={1850:[8.3,8.3,8.3,8.3,9,9.3,9,9.3,8.7,9],1900:[8.4,8.4,8.7,9,9,9,9,9.4,9,9],1950:[24.1,26,26.5,26.7,26.9,26.8,27.2,28.1,28.9,29.1],2000:[172.2,177.1,179.9,184,188.9,195.3,201.6,207.3,215.3,214.5]};
function today(l){
  const c=CPI[Math.floor(l.year/10)*10];if(!c)return'';
  const v=l.price*330/c[l.year%10],m=10**Math.max(0,Math.floor(Math.log10(v))-1);
  return `Roughly ${fmt(v<10?Math.round(v*100)/100:Math.round(v/m)*m)} in 2026 money.`;
}

