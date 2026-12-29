export const SFXN={whoosh:1,thunk:1,crash:1,ting:1,sting:1,creak:1,snap:1,splash:1,pop:1,coin:1,steps:1,click:1,boing:1,ding:1,drum:1};
export const list=l=>[].concat(l.sfx||[]).map(c=>typeof c==='string'?{name:c}:c);
const AUTO={shock:'sting',happy:'ding',laugh:'boing',angry:'drum',think:'click',proud:'coin'};
export const cues=story=>story.lines.flatMap((l,i)=>{let c=list(l);if(l.stopMusic&&!c.length)c=[{name:'sting'}];
  if(!c.length&&story.autoSfx!==false){const fresh=!i||story.lines[i-1].bg!==l.bg,k=l.shake?'thunk':l.flash||fresh&&i?'whoosh':AUTO[l.emotion]||(l.tag||l.label||l.props?'pop':null);
    if(k)c.push({name:k,vol:.7});if(fresh)c.push({name:'steps',at:.05,vol:.6});}
  return c.map(x=>({...x,line:i}));});
export function score(ac,out,T,story,t0,vr,vp,custom={}){
  const sr=ac.sampleRate,nodes=[],rnd=()=>Math.random()*2-1,sin=(f,t)=>Math.sin(6.2832*f*t),E=Math.exp;
  const make=(d,fn)=>{const b=ac.createBuffer(1,Math.ceil(d*sr),sr),a=b.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=fn(i/sr);return b;};
  const play=(b,at,v)=>{const n=ac.createBufferSource(),g=ac.createGain();n.buffer=b;g.gain.value=v;n.connect(g).connect(out);n.start(at);nodes.push(n);return n;};
  const S={whoosh:[.5,t=>rnd()*Math.sin(6.2832*t)**2],thunk:[.3,t=>sin(90,t)*E(-t*14)],crash:[1,t=>(rnd()*.7+sin(50,t))*E(-t*4)],ting:[.8,t=>(sin(1760,t)+sin(2640,t)/2)*E(-t*6)],sting:[1.2,t=>(sin(110,t)+sin(116,t))*E(-t*2.5)],creak:[.7,t=>sin(300,t+.01*sin(9,t))*Math.sin(4.48*t)],snap:[.1,t=>rnd()*E(-t*60)],splash:[.7,t=>rnd()*E(-t*6)*(1-E(-t*40))],pop:[.12,t=>sin(400,t+t*t*6)*E(-t*30)],coin:[.5,t=>sin(t<.08?988:1319,t)*E(-t*7)],steps:[1.2,t=>rnd()*E(-(t%.3)*45)*.8],click:[.05,t=>rnd()*E(-t*120)],boing:[.6,t=>sin(180,t+.012*sin(14,t))*E(-t*4)],ding:[.9,t=>sin(1568,t)*E(-t*5)],drum:[.6,t=>(sin(70,t)+rnd()*.3)*E(-(t%.2)*18)]};
  for(const c of cues(story)){const b=custom[c.name]||make(...S[c.name]),p=b.getChannelData(0).reduce((m,v)=>Math.max(m,Math.abs(v)),.01),L=T.lines[c.line];
    const n=play(b,t0+L.start+(c.at||0)*(L.end-L.start),.5*vp*(c.vol??1)/p);n.stop(t0+L.start+(c.at||0)*(L.end-L.start)+Math.min(b.duration,6));}
  if(story.music!==false){const m=make(2,t=>{const k=t%.5,f=[110,110,146.83,130.81][Math.floor(t*2)%4];return sin(55,k)*E(-k*18)+(sin(f,k)+sin(f*2,k)*.3)*E(-k*5)*.6;});
    const a=m.getChannelData(0),r=Math.sqrt(a.reduce((s,v)=>s+v*v,0)/a.length),n=play(m,t0,.5*vr/r),x=story.lines.findIndex(l=>l.stopMusic);n.loop=true;n.stop(t0+(x<0?T.dur:T.lines[x].start));}
  return nodes;
}
const LAYERS={jhalmuri:'traffic horn bell crowd',fuchka:'traffic crowd bell horn',cha:'crowd kettle bell traffic',market:'crowd horn',mall:'crowd hum',corporate:'keys hum crowd',office:'keys hum',boss:'hum keys',meeting:'hum crowd',reception:'hum keys',classroom:'crowd birds',home:'hum birds',hospital:'hum beep',park:'birds wind',mountain:'wind birds',beach:'waves birds',day:'birds traffic',dusk:'birds crickets',night:'crickets wind'};
const bed=(ac,bg)=>{const sr=ac.sampleRate,N=sr*6,b=ac.createBuffer(1,N,sr),d=b.getChannelData(0),sin=(f,t)=>Math.sin(6.2832*f*t);
  for(const k of (LAYERS[bg]||'wind').split(' ')){let p=0,q=0;for(let i=0;i<N;i++){const t=i/sr,r=Math.random()*2-1;let v=0;
    if(k==='traffic'){p+=.02*(r-p);v=p*1.6+sin(55,t)*.05;}
    else if(k==='crowd'){p+=.12*(r-p);q+=.02*(r-q);v=(p-q)*(.35+sin(1.5,t)**2*.4+sin(3,t+.4)**2*.35)*1.4;}
    else if(k==='wind'){p+=.015*(r-p);v=p*(1.2+sin(1/6,t))*1.5;}
    else if(k==='waves'){p+=.08*(r-p);v=p*(.15+sin(1/12,t)**4)*1.8;}
    else if(k==='kettle'){v=(r-p)*.03;p=r;}
    else if(k==='hum')v=sin(100,t)*.04+sin(50,t)*.03;
    else if(k==='birds'){const c=t%1.2;if(c<.14)v=sin(2600+9000*c,c)*Math.sin(22*c)*.35;}
    else if(k==='horn'){if((t>1.2&&t<1.45)||(t>4.5&&t<4.62))v=Math.sign(sin(415,t))*.1;}
    else if(k==='bell'){const c=t%3;if(c>2&&c<2.6)v=sin(2350,t)*Math.exp(-((c-2)%.18)*14)*.18;}
    else if(k==='keys'){if(t%.17<.006&&sin(.5,t)>-.3)v=r*.35;}
    else if(k==='beep'){if(t%1.5<.09)v=sin(880,t)*.2;}
    else if(k==='crickets'){if(t%.5<.28&&t%.04<.02)v=sin(4200,t)*.15;}
    d[i]+=v;}}
  return b;};
export function soundscape(ac,out,T,story,t0,vr,custom){
  if(story.ambience===false)return[];
  const nodes=[],made={},L=story.lines;let a=0;
  for(let i=1;i<=L.length;i++){if(i<L.length&&L[i].bg===L[a].bg)continue;
    const bg=L[a].bg||'day',b=custom['amb_'+bg]||(made[bg]||=bed(ac,bg)),x=b.getChannelData(0);let q=0;for(let k=0;k<x.length;k+=8)q+=x[k]*x[k];
    const v=Math.min(3,.16*vr/(Math.sqrt(q*8/x.length)||1)),s=t0+(a?T[a].start:0),e=t0+(i<L.length?T[i].start:T[i-1].end+.8),n=ac.createBufferSource(),g=ac.createGain();
    n.buffer=b;n.loop=true;g.gain.setValueAtTime(0,s);g.gain.linearRampToValueAtTime(v,s+.4);g.gain.setValueAtTime(v,Math.max(s+.4,e-.3));g.gain.linearRampToValueAtTime(0,e+.1);
    n.connect(g).connect(out);n.start(s);n.stop(e+.1);nodes.push(n);a=i;}
  return nodes;
}
