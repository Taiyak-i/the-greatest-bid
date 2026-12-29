/* ---------- the stage: a flat, painted theater on one 2D canvas ---------- */
const COLORS={g:'#eab63a',s:'#c3ccd6',b:'#b9763a',c:'#d9713f',r:'#dc2f3c',u:'#3579dc',e:'#2aa568',i:'#f1e3c6',k:'#6d6a78',w:'#9c6236',p:'#f08bb0',o:'#ee7f2d',y:'#f6d247',v:'#8a5bd0',t:'#2fb8b0'};
const iconPath={};
const mix=(a,b,k)=>{const p=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),x=p(a),y=p(b);return '#'+x.map((v,i)=>Math.round(v+(y[i]-v)*k).toString(16).padStart(2,'0')).join('')};
const Stage=(()=>{
  const cv=$('stage'),c=cv.getContext('2d'),NIGHT='#0b0308',sheet=(w,h)=>{const s=document.createElement('canvas');s.width=Math.max(1,w);s.height=Math.max(1,h);return s};
  let hold=0,W=0,H=0,D=1,floorY=0,cx=0,u=1,scene=null,swag=null,swagDark=null,item=null;
  let open=0,from=0,to=0,openT=1,lit=0,litTo=0,house=1,houseTo=1,flick=0,pop=1,bits=[];
  const dust=Array.from({length:46},()=>({h:rnd(.08,.95),x:rnd(-1,1),s:rnd(.6,1.9),v:rnd(.01,.035),p:rnd(0,6)}));

  /* Turn an outline into a cel-shaded prop, plus the shadowy version seen before the light */
  const S=640,M=64;
  function paint(l){
    const p=new Path2D(iconPath[l.icon]),base=COLORS[l.mat],layer=(f)=>{const s=sheet(S,S),x=s.getContext('2d');x.translate(M,M);x.lineJoin='round';f(x);return s};
    const crescent=(col,dx,dy)=>layer(x=>{x.fillStyle=col;x.fill(p);x.globalCompositeOperation='destination-out';x.translate(dx,dy);x.fill(p)});
    const ink=(x,col,w)=>{x.strokeStyle=x.fillStyle=col;x.lineWidth=w;x.stroke(p);x.fill(p)};
    const light=layer(x=>{
      ink(x,'#1d050b',24);
      const g=x.createLinearGradient(80,0,430,512);g.addColorStop(0,mix(base,'#ffffff',.3));g.addColorStop(.45,base);g.addColorStop(1,mix(base,'#2a0714',.34));x.fillStyle=g;x.fill(p);
      x.save();x.clip(p);x.fillStyle='#fff';x.globalAlpha=.13;x.beginPath();x.moveTo(150,-20);x.lineTo(270,-20);x.lineTo(60,540);x.lineTo(-60,540);x.fill();x.restore();
      x.setTransform(1,0,0,1,0,0);x.globalAlpha=.75;x.drawImage(crescent(mix(base,'#ffffff',.72),9,11),0,0);x.globalAlpha=.55;x.drawImage(crescent(mix(base,'#23041a',.72),-9,-11),0,0);
    });
    const dark=layer(x=>{ink(x,'#07030d',24);x.setTransform(1,0,0,1,0,0);x.globalAlpha=.8;x.drawImage(crescent('#4650a8',-6,5),0,0)});
    const a=light.getContext('2d').getImageData(0,0,S,S).data;let x0=S,x1=0,y0=S,y1=0;
    for(let y=0;y<S;y+=2)for(let x=0;x<S;x+=2)if(a[(y*S+x)*4+3]>40){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
    return{light,dark,x0,y0,w:x1-x0+2,h:y1-y0+2};
  }

  /* back drape and floorboards, painted once per window size */
  function paintScene(){
    const s=sheet(W*D,H*D),x=s.getContext('2d');x.scale(D,D);
    const n=Math.max(8,Math.round(W/58)),fw=W/n;
    for(let i=0;i<n;i++){const g=x.createLinearGradient(i*fw,0,(i+1)*fw,0);g.addColorStop(0,'#2c0d2b');g.addColorStop(.35,'#5a2352');g.addColorStop(.6,'#46183f');g.addColorStop(1,'#2c0d2b');x.fillStyle=g;x.fillRect(i*fw,0,fw+1,floorY)}
    x.fillStyle='#7a431f';x.fillRect(0,floorY,W,H-floorY);
    const deep=H-floorY+60,k=16;
    for(let i=-k;i<k;i++){x.fillStyle=['#8a4f26','#7c4420','#93562a','#824a24'][(i+k*4)%4];const a=cx+i*W/k*.72,b=cx+(i+1)*W/k*.72,a2=cx+i*W/k*2.1,b2=cx+(i+1)*W/k*2.1;x.beginPath();x.moveTo(a,floorY);x.lineTo(b,floorY);x.lineTo(b2,floorY+deep);x.lineTo(a2,floorY+deep);x.fill();x.strokeStyle='#4a2410';x.lineWidth=1.5;x.stroke()}
    x.fillStyle='#3b1409';x.fillRect(0,floorY-3,W,5);scene=s;
  }
  /* the scalloped pelmet across the top, bright and dimmed */
  function paintSwag(dim){
    const s=sheet(W*D,H*.3*D),x=s.getContext('2d');x.scale(D,D);const f=h=>mix(h,NIGHT,dim);
    const n=Math.max(2,Math.round(W/250))|1,w=W/n,top=Math.min(H*.045,34),drop=Math.min(H*.075,70);
    for(let i=0;i<n;i++){const a=i*w,b=a+w,curve=d=>{x.beginPath();x.moveTo(a-1,-2);x.lineTo(a-1,top);x.quadraticCurveTo(a+w/2,top+d*2,b+1,top);x.lineTo(b+1,-2);x.closePath()};
      curve(drop);x.fillStyle=f('#a01226');x.fill();x.save();x.clip();
      for(let j=0;j<5;j++){const d=drop*(j/5);x.beginPath();x.moveTo(a,top*(j/6)-4);x.quadraticCurveTo(a+w/2,top+d*2-6,b,top*(j/6)-4);x.strokeStyle=f(j%2?'#c9253b':'#6b0817');x.lineWidth=drop*.13;x.stroke()}
      x.restore();x.beginPath();x.moveTo(a,top);x.quadraticCurveTo(a+w/2,top+drop*2,b,top);x.strokeStyle=f('#7d4b0c');x.lineWidth=13;x.stroke();x.strokeStyle=f('#f0b941');x.lineWidth=8;x.stroke();
    }
    for(let i=0;i<=n;i++){const a=i*w;x.fillStyle=f('#f0b941');x.beginPath();x.arc(a,top,9,0,7);x.fill();x.fillStyle=f('#d99a26');x.beginPath();x.moveTo(a-6,top+6);x.lineTo(a+6,top+6);x.lineTo(a+10,top+38);x.lineTo(a-10,top+38);x.fill();x.strokeStyle=f('#8a5510');x.lineWidth=1.5;for(let j=-1;j<2;j++){x.beginPath();x.moveTo(a+j*3,top+12);x.lineTo(a+j*5,top+37);x.stroke()}}
    return s;
  }
  function pedestal(k){
    const f=(h,sh=0)=>mix(mix('#151026',h,.24+.76*k),'#2a1030',sh*k),y=floorY+u*.32,cap=y-u*1.62,slab=(yy,w,h,col)=>{const g=c.createLinearGradient(cx-w/2,0,cx+w/2,0);g.addColorStop(0,f(col));g.addColorStop(.35,f(mix(col,'#ffffff',.35)));g.addColorStop(1,f(col,.55));c.fillStyle=g;c.beginPath();c.roundRect(cx-w/2,yy,w,h,h*.28);c.fill();c.strokeStyle='#1d050b';c.lineWidth=2;c.stroke()};
    const cw=u*1.35,ct=cap+u*.3,cb=y-u*.24,n=7;
    for(let i=0;i<n;i++){const a=cx-cw/2+i*cw/n,g=c.createLinearGradient(a,0,a+cw/n,0),sh=Math.max(0,(i-2)/n*.95);g.addColorStop(0,f('#a89a90',sh));g.addColorStop(.35,f('#fffaf0',sh));g.addColorStop(1,f('#cfc2b6',sh));c.fillStyle=g;c.fillRect(a,ct,cw/n+.6,cb-ct)}
    c.strokeStyle='#1d050b';c.lineWidth=2;c.strokeRect(cx-cw/2,ct,cw,cb-ct);
    slab(cb-1,u*1.62,u*.12,'#e0a532');slab(y-u*.14,u*2,u*.17,'#e9ded2');slab(cap+u*.17,u*1.62,u*.14,'#e0a532');slab(cap,u*2.1,u*.18,'#f3e9de');
    return cap;
  }
  function beam(k){
    if(k<.01)return;const sx=cx-Math.min(W*.3,u*3.4),sy=-30,by=floorY+u*.3;
    c.save();c.globalCompositeOperation='lighter';
    for(let i=0;i<6;i++){const r=u*(1.95-i*.17),g=c.createLinearGradient(sx,0,cx,by);g.addColorStop(0,`rgba(255,232,180,${.1*k})`);g.addColorStop(1,`rgba(255,226,170,${.028*k})`);c.fillStyle=g;c.beginPath();c.moveTo(sx-10,sy);c.lineTo(sx+10,sy);c.lineTo(cx+r,by);c.lineTo(cx-r,by);c.fill()}
    c.fillStyle='#ffedc4';for(const d of dust){const w=u*1.7*d.h;c.globalAlpha=k*(.25+.35*Math.sin(d.p));c.beginPath();c.arc(sx+(cx-sx)*d.h+d.x*w,sy+(by-sy)*d.h,d.s,0,7);c.fill()}
    c.restore();
  }
  function pool(k){
    if(k<.01)return;c.save();c.globalCompositeOperation='lighter';
    c.translate(cx,floorY+u*.3);c.scale(1,.2);let g=c.createRadialGradient(0,0,u*.6,0,0,u*2.5);g.addColorStop(0,`rgba(255,214,140,${.62*k})`);g.addColorStop(.75,`rgba(255,200,120,${.4*k})`);g.addColorStop(1,'rgba(255,200,120,0)');c.fillStyle=g;c.beginPath();c.arc(0,0,u*2.5,0,7);c.fill();c.restore();
    c.save();c.beginPath();c.rect(0,0,W,floorY);c.clip();c.globalCompositeOperation='lighter';g=c.createRadialGradient(cx+u*.7,floorY-u*2.4,u*.3,cx+u*.7,floorY-u*2.4,u*2.8);g.addColorStop(0,`rgba(255,190,150,${.32*k})`);g.addColorStop(.7,`rgba(255,170,140,${.16*k})`);g.addColorStop(1,'rgba(255,170,140,0)');c.fillStyle=g;c.fillRect(0,0,W,floorY);c.restore();
  }
  /* Velvet: folds bunch up as they are drawn aside, and the hem trails behind the top */
  function curtains(){
    const dim=(1-house)*.55,f=(h,d=dim)=>mix(h,NIGHT,d),edge=Math.min(W*.44,Math.max(u*2.7,W*.36)),half=W/2+30,bot=Math.min(H-12,floorY+u*.62+(house>.5?H*.02:0)),n=Math.max(5,Math.round(half/78)),lag=Math.max(0,open-.2*Math.sin(open*Math.PI));
    for(const side of[-1,1]){const x=(i,o)=>{const inn=-6+(edge+6)*o,q=i/n;return cx+side*(inn+(half-inn)*q)};
      for(let i=n-1;i>=0;i--){const a=x(i,open),b=x(i+1,open),a2=x(i,lag),b2=x(i+1,lag),dep=.12+.2*open,g=c.createLinearGradient(a,0,b,0),wob=6*Math.sin(i*2.1);
        g.addColorStop(0,f('#5f0715'));g.addColorStop(.22,f(mix('#a51027','#5f0715',dep)));g.addColorStop(.45,f('#cf2239'));g.addColorStop(.62,f('#a81329'));g.addColorStop(1,f('#5a0614'));
        const shape=(y0,y1)=>{c.beginPath();c.moveTo(a,y0);if(y0<1){c.quadraticCurveTo(a,y1*.6,a2,y1);c.quadraticCurveTo((a2+b2)/2,y1+14+wob,b2+side,y1);c.quadraticCurveTo(b,y1*.6,b+side,0)}c.closePath()};
        shape(0,bot);c.fillStyle=g;c.fill();
        c.beginPath();c.moveTo(a2,bot-16);c.quadraticCurveTo((a2+b2)/2,bot-2+wob,b2+side,bot-16);c.lineTo(b2+side,bot);c.quadraticCurveTo((a2+b2)/2,bot+14+wob,a2,bot);c.closePath();
        const h=c.createLinearGradient(a2,0,b2,0);h.addColorStop(0,f('#8a5510'));h.addColorStop(.45,f('#ffd368'));h.addColorStop(1,f('#8a5510'));c.fillStyle=h;c.fill()}}
  }
  function layout(){
    W=innerWidth;H=innerHeight;D=Math.min(devicePixelRatio||1,2);cv.width=W*D;cv.height=H*D;cx=W/2;
    const sale=!$('sale').hidden,panel=sale?Math.min(H*.66,Math.max(hold,$('panel').offsetHeight)-24):H*.05;
    /* the show needs 5.1 units of height: 1.6 pedestal, 2.7 item, and air under the pelmet */
    const free=H-panel;u=Math.min((free-Math.min(H*.09,66))/5.05,W/4.5,120);u=Math.max(u,34);floorY=H-panel-u*.62;
    paintScene();swag=paintSwag(0);swagDark=paintSwag(.62);
  }
  let last=performance.now();
  function frame(now){
    requestAnimationFrame(frame);const real=Math.min(.4,(now-last)/1000),dt=Math.min(.05,real),t=now/1000;last=now;
    if(openT<1){openT=Math.min(1,openT+real/(calm?.4:2));const e=openT<.5?4*openT**3:1-((-2*openT+2)**3)/2;open=from+(to-from)*e}
    lit+=(litTo-lit)*Math.min(1,real*(litTo?26:7));flick=Math.max(0,flick-dt);house+=(houseTo-house)*Math.min(1,real*2.6);pop=Math.min(1,pop+dt*3.2);
    const k=lit*(flick>0&&!calm?(Math.sin(now*.09)>.1?1:.3):1);
    if(!calm)for(const d of dust){d.h-=d.v*dt;d.p+=dt;if(d.h<.05)d.h=.95}
    c.setTransform(D,0,0,D,0,0);c.globalAlpha=1;
    if(open>.001){
      c.drawImage(scene,0,0,W,H);c.fillStyle=`rgba(7,3,16,${.8-.3*k})`;c.fillRect(0,0,W,H);
      pool(k);
      c.fillStyle=`rgba(10,2,6,${.25+.35*k})`;c.beginPath();c.ellipse(cx+u*.75*k,floorY+u*.34,u*1.5,u*.2,0,0,7);c.fill();
      const cap=pedestal(k);
      if(item){const s=Math.min(u*2.45/item.h,u*3/item.w),e=pop<1?1+.16*Math.sin(pop*Math.PI)*(1-pop*.4):1,sw=calm?0:Math.sin(t*1.1)*.018;
        c.save();c.translate(cx,cap+3);c.rotate(sw);c.scale(s*(2-e),s*e);const X=-(item.x0+item.w/2),Y=-(item.y0+item.h);c.drawImage(item.dark,X,Y);c.globalAlpha=k;c.drawImage(item.light,X,Y);c.restore()}
      beam(k);
    }
    curtains();
    c.drawImage(swagDark,0,0,W,H*.3);if(house>.01){c.globalAlpha=house;c.drawImage(swag,0,0,W,H*.3);c.globalAlpha=1}
    if(bits.length){bits=bits.filter(b=>b.y<H+20);for(const b of bits){b.vy+=dt*620;b.vx*=1-dt*.8;b.vy*=1-dt*.7;b.x+=b.vx*dt;b.y+=b.vy*dt;b.a+=b.s*dt;c.save();c.translate(b.x,b.y);c.rotate(b.a);c.scale(1,Math.cos(b.a*1.7));c.fillStyle=b.c;c.fillRect(-5,-3.5,10,7);c.restore()}}
  }
  addEventListener('resize',layout);
  return{layout,hold(px){hold=px;layout()},start(){layout();requestAnimationFrame(frame)},
    show(l){item=paint(l);litTo=lit=0;bits=[]},
    light(on){litTo=on?1:0;if(on){flick=.28;pop=calm?1:0}},
    house(v){houseTo=v},
    curtain(o){if((o?1:0)===to&&openT>=1)return Promise.resolve();from=open;to=o?1:0;openT=0;return wait(calm?420:2050)},
    cheer(){if(calm)return;for(let i=0;i<110;i++)bits.push({x:cx+rnd(-u,u),y:floorY-u*rnd(1.8,4),vx:rnd(-420,420),vy:rnd(-620,-120),a:rnd(0,6),s:rnd(-9,9),c:['#f2c14e','#ffe39a','#dc2f3c','#fffaf0'][i%4]})}};
})();

