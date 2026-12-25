// 음향 분야의 공용 계산과 소리 재생. 음향 기초와 팬파이프가 함께 쓴다. 길이는 mm, 온도는 °C, 주파수는 Hz.
const SND=(()=>{
  const END=.6133; // 플랜지가 없는 원통 끝의 개구단 보정 ÷ 반지름 (Levine-Schwinger)
  const c=T=>331.3*Math.sqrt(1+T/273.15); // 건조한 공기의 음속 m/s
  const stopped=(L,r,T=20,n=1,k=END)=>n*c(T)*1000/(4*(L+k*r));   // 한쪽이 막힌 관. n은 1, 3, 5
  const airLen=(f,r,T=20,k=END)=>c(T)*1000/(4*f)-k*r;            // 원하는 음의 공기 기둥 길이
  const open=(L,r,T=20,n=1,k=END)=>n*c(T)*1000/(2*(L+2*k*r));    // 양쪽이 열린 관
  const midi=m=>440*2**((m-69)/12),cents=(f,g)=>1200*Math.log2(f/g);
  const KEY=['도','도♯','레','레♯','미','파','파♯','솔','솔♯','라','라♯','시'];
  // 가장 가까운 평균율 음. 옥타브 번호는 가온다가 4다
  const near=f=>{const m=Math.round(69+12*Math.log2(f/440));return{m,name:KEY[(m%12+12)%12]+(Math.floor(m/12)-1),cents:cents(f,midi(m))}};

  // ── 소리 재생 ──
  // 단추를 눌렀을 때만 소리가 난다. 진폭의 상한은 CAP(최대 출력의 20%, −14dBFS), 처음 값은 그 4분의 1이다.
  const CAP=.2,FMIN=40,FMAX=4000,HOLD=20;
  // 배음의 상대적인 세기. 폐관은 홀수 배음, 사각파는 1/n
  const WAVE={sine:[1],pipe:[1,0,.22,0,.07,0,.025],open:[1,.32,.15,.07,.03],string:[1,.5,.33,.2,.14,.1,.06],square:[1,0,1/3,0,1/5,0,1/7,0,1/9,0,1/11,0,1/13]};
  let ac=null,out=null,live=null,vol=.25,timer=0;const vols=[];
  const level=v=>CAP*Math.max(0,Math.min(1,v));
  // voices: [{f,w:'pipe',g:1}]. 어떤 조합도 클리퍼를 지나므로 출력의 진폭은 CAP을 넘지 않는다
  const graph=(ctx,voices,v,t0=ctx.currentTime)=>{
    const sum=ctx.createGain(),clip=ctx.createWaveShaper(),env=ctx.createGain(),master=ctx.createGain(),tot=voices.reduce((a,x)=>a+(x.g||1),0);
    clip.curve=new Float32Array([-1,0,1]);env.gain.setValueAtTime(0,t0);env.gain.linearRampToValueAtTime(1,t0+.04);master.gain.value=level(v);sum.connect(clip).connect(env).connect(master).connect(ctx.destination);
    const osc=voices.map(x=>{const a=[0,...WAVE[x.w||'sine']],o=ctx.createOscillator(),g=ctx.createGain();o.setPeriodicWave(ctx.createPeriodicWave(new Float32Array(a.length),new Float32Array(a)));o.frequency.value=Math.max(FMIN,Math.min(FMAX,x.f));g.gain.value=(x.g||1)/tot;o.connect(g).connect(sum);o.start(t0);return o});
    return{osc,env,master}};
  const context=()=>{ac??=new(window.AudioContext||window.webkitAudioContext)();ac.resume();return ac};
  const stop=()=>{clearTimeout(timer);if(!live)return;const{g,b,src}=live,t=ac.currentTime;live=null;b.setAttribute('aria-pressed','false');b.textContent=b.dataset.off;
    g.env.gain.cancelScheduledValues(t);g.env.gain.setValueAtTime(g.env.gain.value,t);g.env.gain.linearRampToValueAtTime(0,t+.05);(src||g.osc).forEach(o=>o.stop(t+.08))};
  const hold=()=>{clearTimeout(timer);timer=setTimeout(stop,HOLD*1000)};
  const ok=l=>l.every(x=>x.f>=FMIN&&x.f<=FMAX);
  // 소리 단추. voices()는 현재 값으로 만든 음원 목록이다. 값이 바뀌면 sync를 불러 울리는 음을 고친다
  const toggle=(b,voices)=>{b.dataset.off=b.textContent;b.setAttribute('aria-pressed','false');b.voices=voices;
    b.onclick=()=>{const was=live&&live.b===b;stop();if(was)return;const l=voices();if(!ok(l))return;try{live={g:graph(context(),l,vol),b}}catch{return}b.setAttribute('aria-pressed','true');b.textContent='소리 끄기';hold()}};
  const sync=()=>{if(!live||!live.b.voices)return;const l=live.b.voices();if(!ok(l)||l.length!==live.g.osc.length)return stop();l.forEach((x,i)=>live.g.osc[i].frequency.setTargetAtTime(x.f,ac.currentTime,.015));hold()};
  // 손뼉처럼 짧은 소리와 잔향. t60은 60dB 줄어드는 시간(초)
  const clapData=(rate,t60)=>{const n=Math.floor(rate*Math.min(6,t60+.05)),a=new Float32Array(n);let y=0;for(let i=0;i<n;i++){y+=.35*(Math.random()*2-1-y);a[i]=Math.max(-1,Math.min(1,1.6*y))*Math.exp(-6.9078*i/rate/t60)}return a};
  const clap=(b,t60)=>{b.dataset.off=b.textContent;b.onclick=()=>{stop();try{const x=context(),d=clapData(x.sampleRate,t60()),u=x.createBuffer(1,d.length,x.sampleRate),s=x.createBufferSource(),env=x.createGain(),master=x.createGain();u.copyToChannel(d,0);s.buffer=u;master.gain.value=level(vol);s.connect(env).connect(master).connect(x.destination);s.start();const me=live={g:{env,master,osc:[]},b,src:[s]};s.onended=()=>{if(live===me)live=null}}catch{}}};
  const volume=(i,o)=>{vols.push([i,o]);i.min=0;i.max=100;i.step=5;const show=()=>vols.forEach(([a,b])=>{a.value=Math.round(vol*100);b.textContent=Math.round(vol*100)+'%'});i.oninput=()=>{vol=Math.max(0,Math.min(1,i.value/100));show();if(live)live.g.master.gain.setTargetAtTime(level(vol),ac.currentTime,.02)};show()};
  if(typeof addEventListener==='function'){addEventListener('pagehide',stop);document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})}
  return{END,c,stopped,open,airLen,midi,cents,near,CAP,FMAX,WAVE,graph,clapData,level,toggle,sync,clap,stop,volume,playing:()=>live?.b||null};
})();
