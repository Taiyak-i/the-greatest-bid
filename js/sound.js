/* ---------- sound: everything is synthesized ---------- */
const Snd=(()=>{
  let ac,master,mus,fx,rev,noise,timer,step=0,nextT=0,mood='idle';
  const midi=n=>440*2**((n-69)/12);
  function start(){
    if(ac){ac.resume();return}
    const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
    ac=new AC();master=ac.createDynamicsCompressor();master.threshold.value=-8;master.ratio.value=8;master.connect(ac.destination);
    mus=ac.createGain();fx=ac.createGain();mus.connect(master);fx.connect(master);levels();
    noise=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);
    const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
    const ir=ac.createBuffer(2,ac.sampleRate*2.6,ac.sampleRate);
    for(let c=0;c<2;c++){const b=ir.getChannelData(c);for(let i=0;i<b.length;i++)b[i]=(Math.random()*2-1)*(1-i/b.length)**3}
    rev=ac.createConvolver();rev.buffer=ir;const rg=ac.createGain();rg.gain.value=.5;rev.connect(rg);rg.connect(master);
    nextT=ac.currentTime+.1;timer=setInterval(schedule,90);
  }
  const levels=()=>{if(!ac)return;mus.gain.setTargetAtTime(saved.music?.55:0,ac.currentTime,.1);fx.gain.setTargetAtTime(saved.fx?.9:0,ac.currentTime,.05)};
  function env(t,a,peak,dur,bus,wet){
    const g=ac.createGain();g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(peak,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
    g.connect(bus);if(wet&&(bus===mus?saved.music:saved.fx)){const w=ac.createGain();w.gain.value=wet;g.connect(w);w.connect(rev)}
    return g;
  }
  function tone(t,f,dur,{type='sine',peak=.2,a=.01,to,cut,bus=fx,wet=.3,det=0}={}){
    const o=ac.createOscillator();o.type=type;o.frequency.setValueAtTime(f,t);o.detune.value=det;if(to)o.frequency.exponentialRampToValueAtTime(to,t+dur);
    let n=o;if(cut){const l=ac.createBiquadFilter();l.type='lowpass';l.frequency.value=cut;o.connect(l);n=l}
    n.connect(env(t,a,peak,dur,bus,wet));o.start(t);o.stop(t+dur+.05);
  }
  function hiss(t,dur,{f=1000,q=1,peak=.3,a=.005,to,type='bandpass',bus=fx,wet=.2}={}){
    const s=ac.createBufferSource();s.buffer=noise;s.loop=true;const b=ac.createBiquadFilter();b.type=type;b.frequency.setValueAtTime(f,t);b.Q.value=q;if(to)b.frequency.exponentialRampToValueAtTime(to,t+dur);
    s.connect(b);b.connect(env(t,a,peak,dur,bus,wet));s.start(t,Math.random());s.stop(t+dur+.05);
  }
  const drum=(t,p=.5,bus=mus)=>{tone(t,95,.9,{to:42,peak:p,a:.004,bus,wet:.6});hiss(t,.09,{f:300,peak:p*.4,bus})};
  const str=(t,n,dur,p)=>{for(const det of[-9,8])tone(t,midi(n),dur,{type:'sawtooth',peak:p,a:Math.min(.5,dur*.3),cut:1100,det,bus:mus,wet:.7})};
  /* Sixteen steps to a bar, D minor: slow dread while dark, driving strings while bidding */
  const roots=[38,34,31,33],chords=[[62,65,69],[62,65,70],[62,67,70],[61,64,69]];
  function schedule(){
    if(!ac||ac.state!=='running')return;
    if(nextT<ac.currentTime-.5)nextT=ac.currentTime+.05;
    while(nextT<ac.currentTime+.25){
      const s=step%16,bar=(step>>4)%4,t=nextT,dt=mood==='bid'?.125:mood==='hurry'?.1:.17;
      if(saved.music){
        if(mood==='idle'){
          if(!s){str(t,roots[bar]+12,2.8,.05);chords[bar].forEach(n=>str(t,n-12,2.8,.022))}
          if(s%4===2)tone(t,midi(chords[bar][(s>>2)%3]+12),.7,{type:'triangle',peak:.05,bus:mus,wet:.9});
        }else if(mood==='dark'){
          if(!s){str(t,26,2.9,.12);str(t,38,2.9,.08);str(t,bar%2?69:68,2.9,.022)}
          if(s%8===0||s%8===2)drum(t,.32);
          hiss(t,.12,{f:180,peak:.03+.004*s,bus:mus});
        }else if(mood==='bid'||mood==='hurry'){
          const r=roots[bar]+12,pat=[0,12,7,12,3,12,7,12];
          tone(t,midi(r+(bar%2&&pat[s%8]===3?4:pat[s%8])),.16,{type:'sawtooth',peak:s%4?.07:.12,cut:mood==='hurry'?2400:1300,bus:mus,wet:.3});
          if(!s){str(t,roots[bar],dt*16,.09);chords[bar].forEach(n=>str(t,n,dt*16,.018))}
          if(s===0||s===6||s===10)drum(t,.4);
          if(s%4===2)hiss(t,.04,{f:7000,peak:.07,bus:mus,wet:0});
          if(mood==='hurry'&&s%4===0)tone(t,1900,.05,{type:'square',peak:.04,bus:mus,wet:.1});
        }
      }
      nextT+=dt;step++;
    }
  }
  const on=f=>(...a)=>{if(ac&&saved.fx)f(ac.currentTime+.01,...a)};
  return{start,levels,
    mood(m){if(m!==mood){mood=m;step=0;if(ac)nextT=Math.max(ac.currentTime+.05,Math.min(nextT,ac.currentTime+.1))}},
    curtain:on(t=>{hiss(t,2.1,{f:500,to:1500,q:.6,peak:.28,a:.5});for(let i=0;i<9;i++)tone(t+.15+i*.19+rnd(0,.05),rnd(1500,2200),.05,{type:'triangle',peak:.025})}),
    roll:on(t=>{for(let i=0;i<34;i++)hiss(t+i*.033,.06,{f:1900,q:.7,peak:.02+i*.0035,wet:.15});tone(t,60,1.2,{type:'sawtooth',to:150,peak:.12,a:1,cut:500})}),
    /* Stage light: breaker thunk, ringing metal housing, then the lamp's hum dying away */
    spot:on(t=>{hiss(t,.07,{f:2600,q:.4,peak:.95,a:.001,wet:.5});tone(t,130,.55,{to:38,peak:.62,a:.002,wet:.8});hiss(t+.045,.15,{f:420,q:.8,peak:.75,a:.002,wet:.7});
      for(const[f,p]of[[811,.1],[1307,.07],[2143,.05],[3490,.03]])tone(t+.01,f,.9,{peak:p,a:.001,wet:.8});
      for(const f of[120,240,361])tone(t+.05,f,2.2,{type:'sawtooth',peak:.045,cut:900,wet:.1});}),
    sting:on(t=>{for(const n of[38,50,57,62,65])tone(t,midi(n),1.6,{type:'sawtooth',peak:.07,cut:1800,wet:.8})}),
    paddle:on((t,i)=>{hiss(t+i*.08,.12,{f:900,to:2200,peak:.14});tone(t+i*.08,300+i*60,.08,{type:'triangle',peak:.1})}),
    tick:on(t=>tone(t,1500,.05,{type:'square',peak:.06,wet:.1})),
    gavel:on(t=>{for(const d of[0,.2]){hiss(t+d,.06,{f:1500,q:1.4,peak:.9,a:.001,wet:.5});tone(t+d,240,.16,{to:120,peak:.7,a:.001,wet:.6});tone(t+d,760,.07,{type:'triangle',peak:.3,a:.001})}}),
    win:on(t=>{t+=.45;[62,66,69,74].forEach((n,i)=>{for(const det of[-6,6])tone(t+i*.09,midi(n),1.7-i*.09,{type:'sawtooth',peak:.06,cut:2600,det,wet:.6})});
      for(let i=0;i<130;i++)hiss(t+.1+Math.abs(rnd(-1,1)+rnd(-1,1))*1.3,.03,{f:rnd(900,2600),q:1.2,peak:rnd(.03,.13),a:.001,wet:.25})}),
    lose:on(t=>{t+=.45;[[57,.34],[56,.34],[55,.34],[54,1.3]].forEach(([n,d],i)=>tone(t+i*.36,midi(n-5),d,{type:'sawtooth',peak:.13,a:.03,cut:800,to:i===3?midi(47):undefined}))}),
  };
})();

