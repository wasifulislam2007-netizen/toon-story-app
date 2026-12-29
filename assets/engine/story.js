import {setCtx,ctx,W,H,clamp,eo,eio,eob,seg} from './core/lib.js';
const lerp=(a,b,k)=>a+(b-a)*k;
import {T} from './core/timing.js';
import {buildCaptions,drawCaption} from './core/captions.js';
import * as K from './core/kit.js';
import {scene,ambient} from './scenes.js';
import {score,soundscape,SFXN,list} from './audio.js';
let track=[],custom={},voiceBuf=null,vr=.1,vp=.5;
const cv=document.getElementById('cv'); setCtx(cv.getContext('2d'));
const send=m=>window.app.postMessage(m), ac=new AudioContext();
let story,envs=[],bufs=[],raf=0,playing=[],rec=null;
const LOOK={man:{shirt:'#F08A3C',pants:'#34406B',hair:'short',mustache:true},woman:{shirt:'#E86AA0',pants:'#4A3A2A',hair:'bun'},
  boy:{shirt:'#3E7BD4',pants:'#3A3A4A',hair:'spiky',k:.8},girl:{shirt:'#8A5BD6',pants:'#3A3A4A',hair:'bun',k:.8}};
LOOK.oldman={shirt:'#EDE6D6',pants:'#6B6B75',hair:'short',hairC:'#D5D5DA',mustache:true};LOOK.oldwoman={shirt:'#7D8F69',pants:'#4A4A55',hair:'bun',hairC:'#D5D5DA'};
const cam=i=>{const s=story.lines[i],c=(s.cast||[]).find(c=>c.id&&c.id===(s.focus??s.speaker)),shot=s.shot||(c?(i%2?'mid':'close'):['wide','mid','wide'][i%3]),
  z={wide:1,mid:1.9,close:3.6}[shot]||1,h=K.HERO*((c&&LOOK[c.who]||LOOK.man).k||1),x=s.spot?[270,540,810,540][s.spot-1]:c?c.x??540:[540,360,720][i%3];
  return[clamp(x,540/z,W-540/z),shot==='wide'?900:K.GROUND-h*(shot==='close'?.72:.55),z];};
const SHIRT=['#F08A3C','#2E8B57','#C0392B','#2874A6','#8E44AD','#D4AC0D','#16A085','#7B5A3A'],SKIN=['#C98B62','#A86B45','#E0AC85'];
const HAIR={man:['short','side','bald'],woman:['bun','long'],boy:['spiky','cap','side'],girl:['long','bun'],oldman:['bald','short'],oldwoman:['bun']};
let ids=[];
const style=c=>{const n=Math.max(0,ids.indexOf(c.id)),w=LOOK[c.who]?c.who:'man',old=w.startsWith('old');
  return{...LOOK[w],shirt:SHIRT[n%8],skin:SKIN[n%3],hair:HAIR[w][n%HAIR[w].length],glasses:old||n%5===4,mustache:w==='oldman'||(w==='man'&&n%2===0),
  scarf:w.endsWith('woman')||w==='girl'?SHIRT[(n+3)%8]:w==='oldman'?'#B03A2E':undefined,cap:'#C0392B',k:{boy:.76,girl:.73,woman:.93,oldman:.93,oldwoman:.86}[w]||1,...c.look};};
const wave=(t,f,n)=>Math.sin(t*f)*n;
const gesture=(e,t)=>e==='angry'?{L:[45,60+wave(t,11,15)],R:[75,45+wave(t,11,22)]}:e==='happy'||e==='laugh'?{L:[95+wave(t,7,14),35],R:[95-wave(t,7,14),35]}:e==='shock'?{L:[110,40],R:[110,40]}:e==='sad'?{L:[6,4],R:[6,4]}:e==='think'?{L:[14,8],R:[35,128+wave(t,2,6)]}:{L:[18+wave(t,2.7,10),25],R:[55+wave(t,4,22),65+wave(t,3,15)]};
const POSE={hang:t=>({L:[8,4],R:[8,4]}),point:t=>({L:[12,8],R:[88,4]}),up:t=>({L:[12,8],R:[165,8]}),wave:t=>({L:[12,8],R:[125,40+wave(t,9,25)]}),hip:t=>({L:[45,-95],R:[45,-95]}),belly:t=>({L:[22,-118],R:[22,-118]}),temple:t=>({L:[12,8],R:[50,140+wave(t,8,5)]}),cheek:t=>({L:[12,8],R:[28,142]}),cross:t=>({L:[38,-138],R:[30,-138]}),shield:t=>({L:[75,45],R:[75,45]}),thumb:t=>({L:[12,8],R:[60,70]}),lift:t=>({L:[140,15],R:[140,15]}),reach:t=>({L:[70,8],R:[90,8]})};
const armOf=(l,t)=>POSE[l.pose]?.(t)||gesture(l.emotion||'talk',t);
const MOVES={push:1,pull:1,panL:1,panR:1},FXN={dust:1,leaves:1,sparks:1,zzz:1};
const particles=(k,lt,cx,cy,z)=>{for(let n=0;n<24;n++){const r=(n*37)%101/101,v=(lt*(.25+r*.3)+n/24)%1,x=cx+(r-.5)*1000/z;
  if(k==='zzz'){if(n<3)K.text('Z',cx+40+n*45,cy-200/z-v*80,40+n*14,'#3B5BDB');continue;}
  ctx.globalAlpha=1-v;ctx.fillStyle=k==='dust'?'#C9B08C':k==='leaves'?'#4E9A57':'#FFD43B';ctx.beginPath();ctx.ellipse(x,k==='dust'?K.GROUND-v*180*r:cy+(v-.5)*1400/z,k==='dust'?22:12,k==='leaves'?6:12,v*6,0,7);ctx.fill();}ctx.globalAlpha=1;};
const words=(l,i,s,dur)=>{const ws=l.text.replace(/<[^>]*>/g,'').split(/\s+/).filter(w=>/[\p{L}\p{N}]/u.test(w)),all=ws.join('').length;for(const w of ws){const d=dur*w.length/all;T.words.push({w:w.replace(/\*/g,''),line:i,s,e:s+d});s+=d;}};
const REST={L:[12,8],R:[12,8]};
const blend=(c,i,t,to,lt)=>{const p=story.lines[i-1],from=p&&p.speaker===c.id?armOf(p,t):REST,k=eio(clamp(lt/.5)),m=n=>from[n].map((v,q)=>lerp(v,to[n][q],k));return{L:m('L'),R:m('R')};};
const viseme=t=>{const w=T.words.find(w=>t>=w.s&&t<w.e); if(!w)return; const g=[...w.w],ch=g[Math.floor((t-w.s)/(w.e-w.s)*g.length)]||'';
  return /[আাaA]/.test(ch)?'a':/[ওোঔৌউুঊূoOuU]/.test(ch)?'o':/[ইিঈীএেঐৈeEiI]/.test(ch)?'e':/[পফবভমpbmPBM]/.test(ch)?'m':undefined;};
const REACT={angry:'worry',happy:'happy',laugh:'happy',shock:'shock',sad:'sad',worry:'worry',smug:'think',proud:'happy'};
const EM={happy:[1.18,1],laugh:[1.25,1.25],angry:[1.15,1.15],sad:[.9,.7],shock:[.85,1.35],whisper:[.9,.55]};
const ICON={angry:'💢',sad:'💧',worry:'💦',shock:'❗',happy:'✨',laugh:'✨',think:'❓'};
const emote=(e,lt,x,y,h)=>{if(!ICON[e]||lt<.1||lt>1.6)return;ctx.font=`${h*.17*Math.min(1,(lt-.1)*6)}px sans-serif`;ctx.textAlign='center';ctx.fillStyle='#E03131';ctx.fillText(ICON[e],x+h*.24,y-h*.96-Math.sin(lt*7)*6);};
const VIS={a:[3,3.3],o:[1.9,2.8],u:[1.4,1.9],e:[3.9,1.9],i:[4.1,1.1],m:[2.7,0],f:[2.8,.5],s:[3.3,.8],c:[2.7,1.3]};
const VW=[['aAআাआा','a'],['oOঅওোঔৌअओोऔौ','o'],['uUwউঊুূउऊुू','u'],['eEএেঐৈएेऐै','e'],['iIyইঈিীइईिी','i']];
const CN=[['mbpMBPমবপফভमबपफभ','m'],['fvFV','f'],['szjSZJশষসচছজঝशषसचछजझ','s']];
const phon=w=>{const g=[...w],out=[];g.forEach((ch,n)=>{const v=VW.find(x=>x[0].includes(ch));if(v)return out.push([v[1],1]);if(!/\p{L}/u.test(ch))return;
  out.push([CN.find(x=>x[0].includes(ch))?.[1]||'c',.5]);const nx=g[n+1];
  if(/[\u0995-\u09B9\u09DC-\u09DF\u0915-\u0939]/.test(ch)&&nx&&!/[\u09BC\u09BE-\u09CD\u093C\u093E-\u094D]/.test(nx))out.push([ch<'\u0980'?'a':'o',.7]);});return out;};
const lips=(l,env)=>{const seq=l.text.replace(/<[^>]*>/g,'').split(/\s+/).flatMap(phon),W=seq.reduce((s,p)=>s+p[1],0),n=env.filter(v=>v>.07).length;
  let j=0,p=0,acc=seq[0]?.[1];
  const raw=env.map(v=>{if(v<=.07||!seq.length)return[2.7,0,0];const pos=(j++ +.5)/n*W;while(pos>acc&&p<seq.length-1)acc+=seq[++p][1];const[w,h]=VIS[seq[p][0]];return[w,h*(.45+.55*v),1,seq[p][0]];});
  return raw.map((f,q)=>{const a=raw[q-1]||f,b=raw[q+1]||f;return[(a[0]+2*f[0]+b[0])/4,f[3]==='m'?0:(a[1]+2*f[1]+b[1])/4,f[2]];});};
// per emotion: gain, treble dB, tremble Hz, tremble depth, speed at start, speed at end, pause before (s)
const ACT={angry:[1.45,7,0,0,1.05,.97,.14],happy:[1.1,4,0,0,.98,1.04,.22],laugh:[1.15,4,7,.025,1,1.03,.2],sad:[.72,-8,4.5,.018,1,.94,.65],worry:[.85,-2,7.5,.022,.98,1.02,.4],
  shock:[1.3,6,9,.015,.96,1.07,.1],think:[.85,-3,0,0,.97,1,.6],proud:[1.15,2,0,0,1,.97,.35],smug:[.95,1,0,0,.96,1.03,.4],whisper:[.5,5,0,0,1,1,.4]};
const BG=['boss','meeting','reception','home','hospital','park','jhalmuri','fuchka','cha','market','mall','corporate','beach','mountain','classroom','office','day','dusk','night'];
const at=f=>(p,s)=>f(p.x,p.y,s);
const PROP={shop:(p,s)=>K.shop(p.x,p.y,s,p.label),stall:(p,s)=>K.stall(p.x,p.y,s,p.label),sign:(p,s)=>K.sign(p.x,p.y,s,p.label),
  bike:at(K.bike),car:at(K.car),cup:at(K.cup),phone:at(K.phone),bulb:at(K.bulb),clock:at(K.clock),laptop:at(K.laptop),desk:at(K.desk),
  coin:at(K.coin),cash:at(K.cash),coins:(p,s)=>K.coinStack(p.x,p.y,p.n||6,s),tick:at(K.tick),cross:at(K.xMark),sparkle:at(K.sparkle),question:at(K.qmark),alert:at(K.exclaim),pump:at(K.pump)};
const HIGH=['coin','tick','cross','sparkle','question','alert','bulb','clock'];
const box=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h);ctx.strokeStyle='#231A2B';ctx.lineWidth=5;ctx.strokeRect(x,y,w,h);};
const bench=(x,y,w)=>{box(x-w/2+24,y+30,24,110,'#7C5231');box(x+w/2-48,y+30,24,110,'#7C5231');box(x-w/2,y,w,34,'#B97F48');box(x-w/2+12,y+34,w-24,44,'#8A5B3A');};
function classroom(board){
  ctx.fillStyle='#F4E7CE';ctx.fillRect(-300,-300,W+600,1500);ctx.fillStyle='#C79A63';ctx.fillRect(-300,1200,W+600,1000);
  box(70,400,940,500,'#8A5B3A');box(98,428,884,444,'#2F5D4A');box(70,900,940,22,'#B97F48');box(150,884,80,14,'#FFFFFF');
  const L=String(board||'').split('\n');L.forEach((s,i)=>K.text(s,540,650+(i-(L.length-1)/2)*100,70,'#F4F7F2'));
}
function draw(t){
  t=clamp(t,0,T.dur-1e-3); let i=T.lines.length-1; while(i>0&&T.lines[i].start-.08>t)i--;
  const s=story.lines[i], a=i?T.lines[i].start-.08:0, b=i<T.lines.length-1?T.lines[i+1].start-.08:T.dur, lt=t-a;
  ctx.setTransform(1,0,0,1,0,0); ctx.globalAlpha=1; ctx.fillStyle='#000'; ctx.fillRect(0,0,W,H);
  const q=eio(clamp(lt/.55)),to=cam(i),from=i?cam(i-1):to,[cx,cy,cz]=to.map((v,n)=>lerp(from[n],v,q)),mp=eio(clamp(lt/(b-a))),z=cz*(s.move==='push'?1+.22*mp:s.move==='pull'?1.22-.22*mp:1+.035*mp),pan=(s.move==='panL'?.5-mp:s.move==='panR'?mp-.5:0)*160,quake=s.shake&&lt<.5?Math.sin(lt*70)*22*(1-lt*2):0;
  ctx.save(); ctx.translate(540+quake,900); ctx.scale(z,z); ctx.translate(-cx-pan,-cy);
  const front=scene(s.bg,t), open=envs[i]?.[Math.floor((t-T.lines[i].start)*30*(s.fx||1))]||0, mouth=(open+(envs[i]?.[Math.floor((t-T.lines[i].start)*30*(s.fx||1))-1]||0))/2, fresh=!i||story.lines[i-1].bg!==s.bg, sp=(s.cast||[]).find(c=>c.id===s.speaker);
  if(front){} else if(s.bg==='classroom')classroom(s.board); else if(s.bg==='office')K.office({t}); else K.sky({time:['dusk','night'].includes(s.bg)?s.bg:'day',t});
  for(const p of s.props||[]){const q={...p,x:p.x??540,y:p.y??(HIGH.includes(p.type)?650:1276)}; PROP[p.type]?.(q,(p.s??1.3)*eob(seg(lt,0,.3)));}
  for(const c of s.cast||[]){const L=style(c), on=c.id&&c.id===s.speaker, e=on?(s.emotion||'talk'):(c.mood||(sp&&lt>.35&&REACT[s.emotion])||'calm'), d=c.dir||(sp&&!on&&(sp.x??540)<(c.x??540)?-1:1), f=on?track[i]?.[Math.floor((t-T.lines[i].start)*30*(s.fx||1))]:null, em=EM[e]||[1,1], mw=f?f[0]*em[0]:0, mh=f?f[1]*em[1]:0, home=c.x??540, w=fresh&&cam(i)[2]===1?eo(clamp(lt/1.3)):1,
    px=lerp(home<540?-200:W+200,home,w)+(on&&e==='angry'?Math.sin(t*30)*5:0), hop=on&&(e==='happy'||e==='laugh')?Math.abs(Math.sin(t*8))*18:0;
    K.person({...L,arms:w<1?{L:[14+wave(lt,11,18),10],R:[14-wave(lt,11,18),10]}:blend(c,i,t,on?armOf(s,t):POSE[c.pose]?.(t)||REST,lt),mw:f?mw:undefined,mh:f?mh:undefined,look:[!on&&sp?Math.sign((sp.x??540)-home)*d:0,0],walk:w<1?lt*11:undefined,x:px,y:K.GROUND-hop-mh*2,h:K.HERO*(L.k||1),t,ph:home/90,mood:e,open:f&&f[2]?Math.max(.12,mh/3.2):0,dir:d,blink:(t+home/300)%3.3<.12?1:0});if(on||e==='shock')emote(e,lt,px,K.GROUND-hop,K.HERO*(L.k||1));}
  front?.();
  if(s.effect)particles(s.effect,lt,cx,cy,z);
  if(s.bg==='classroom'){for(const c of s.cast||[])if(c.who==='boy'||c.who==='girl')bench(c.x??540,1180,270); bench(270,1310,430);bench(810,1310,430);}
  if(s.tag)K.tag(s.tag,540,420,{sc:eob(seg(lt,.35,.6))});
  ctx.restore(); if(s.label)K.pill(s.label,540,165,eob(clamp(lt/.22)));
  if(s.flash&&lt<.25){ctx.globalAlpha=1-lt*4;ctx.fillStyle='#FFF';ctx.fillRect(0,0,W,H);ctx.globalAlpha=1;}
  drawCaption(t); const f=Math.min(t/.25,(T.dur-t)/.35,1); if(f<1){ctx.globalAlpha=1-clamp(f);ctx.fillStyle='#000';ctx.fillRect(0,0,W,H);ctx.globalAlpha=1;}
}
function stop(){cancelAnimationFrame(raf);playing.forEach(n=>{try{n.stop()}catch{}});playing=[];}
async function load(st,n){
  const bad=st.lines.find(l=>l.bg&&!BG.includes(l.bg)); if(bad)throw 'অজানা জায়গা: '+bad.bg+' | চলবে: '+BG.join(', ');
  for(const l of st.lines)l.text=l.text.replace(/<[^>]*>\s*/g,'');
  for(const l of st.lines)for(const [v,ok] of [[l.pose,POSE],[l.move,MOVES],[l.effect,FXN],...(l.cast||[]).map(c=>[c.pose,POSE])])if(v&&!(v in ok))throw 'অজানা নাম: '+v;
  custom={};
  for(const c of st.lines.flatMap(list))if(!SFXN[c.name]&&!custom[c.name]){const r=await fetch('/sfx/'+encodeURIComponent(c.name));if(!r.ok)throw 'এই SFX নেই: '+c.name;custom[c.name]=await ac.decodeAudioData(await r.arrayBuffer());}
  for(const bg of new Set(st.lines.map(l=>l.bg||'day'))){const r=await fetch('/sfx/amb_'+bg);if(r.ok)custom['amb_'+bg]=await ac.decodeAudioData(await r.arrayBuffer());}
  stop(); ids=[...new Set(st.lines.flatMap(l=>(l.cast||[]).map(c=>c.id)))]; story=st; bufs=[]; T.lines=[]; T.words=[]; let t=.35;
  await document.fonts.load('700 40px Bangla'); await document.fonts.load('900 40px Inter');
  const rms=buf=>{const d=buf.getChannelData(0),step=Math.floor(buf.sampleRate/30),env=[];for(let o=0;o<d.length;o+=step){let q=0;for(let x=o;x<o+step&&x<d.length;x++)q+=d[x]*d[x];env.push(Math.sqrt(q/step));}return env;};
  const norm=(env,top)=>env.map(v=>Math.min(1,v/top*1.3));
  envs=[];voiceBuf=null;
  if(!n){
    voiceBuf=await ac.decodeAudioData(await (await fetch(`/v?${Date.now()}`)).arrayBuffer());
    const env=rms(voiceBuf),top=env.reduce((m,v)=>Math.max(m,v),.001),all=st.lines.reduce((s,l)=>s+l.text.length,0),cut=[0];let acc=0;
    for(let i=0;i<st.lines.length-1;i++){acc+=st.lines[i].text.length;const k=Math.round(acc/all*env.length);let best=k;for(let q=k-24;q<=k+24;q++)if(env[q]<env[best])best=q;cut.push(Math.max(best,cut[i]+6));}
    cut.push(env.length);
    st.lines.forEach((l,i)=>{const a=l.start??cut[i]/30,b=l.end??st.lines[i+1]?.start??cut[i+1]/30;envs[i]=norm(env.slice(Math.round(a*30),Math.round(b*30)),top);words(l,i,a,b-a);T.lines.push({start:a,end:b});});
  }
  for(let i=0;i<n;i++){
    const buf=await ac.decodeAudioData(await (await fetch(`/a/${i}?${Date.now()}`)).arrayBuffer()); bufs.push(buf);
    const env=rms(buf);envs[i]=norm(env,env.reduce((m,v)=>Math.max(m,v),.001));
    const fx=st.lines[i].fx||1,len=buf.duration/fx,v0=Math.max(0,envs[i].findIndex(v=>v>.07)),v1=envs[i].length-Math.max(0,[...envs[i]].reverse().findIndex(v=>v>.07)); words(st.lines[i],i,t+v0/30/fx,(v1-v0)/30/fx); T.lines.push({start:t,end:t+len}); t+=len+(ACT[st.lines[i+1]?.emotion]?.[6]??.28);
  }
  track=st.lines.map((l,i)=>lips(l,envs[i]));
  let sum=0,cnt=0;vp=.05;for(const b of voiceBuf?[voiceBuf]:bufs){const d=b.getChannelData(0);for(let q=0;q<d.length;q+=4){const v=Math.abs(d[q]);if(v>.01){sum+=v*v;cnt++;if(v>vp)vp=v;}}}vr=Math.sqrt(sum/(cnt||1));
  T.dur=voiceBuf?voiceBuf.duration:t+.8; buildCaptions(st); draw(1);
  const f=s=>new Date(s*1000).toISOString().substr(11,12).replace('.',',');
  send('srt:'+T.lines.map((l,i)=>`${i+1}\n${f(l.start)} --> ${f(l.end)}\n${st.lines[i].text}\n`).join('\n')); send('loaded');
}
async function run(record){
  stop(); await ac.resume(); let out=ac.destination;
  if(record){
    const dest=ac.createMediaStreamDestination(), ms=cv.captureStream(30); ms.addTrack(dest.stream.getAudioTracks()[0]); out=dest;
    const mime=['video/mp4;codecs=avc1.640028,mp4a.40.2','video/mp4'].find(m=>MediaRecorder.isTypeSupported(m));
    if(!mime)return send('error:Android System WebView update korun (MP4 support nei)');
    const parts=[]; rec=new MediaRecorder(ms,{mimeType:mime,videoBitsPerSecond:8e6});
    rec.ondataavailable=e=>parts.push(e.data);
    rec.onstop=async()=>{try{await fetch('/out',{method:'POST',body:new Blob(parts,{type:'video/mp4'})});send('done')}catch(e){send('error:'+e)}};
    draw(0); rec.start(1000);
  }
  const lim=ac.createDynamicsCompressor();lim.threshold.value=-3;lim.knee.value=0;lim.ratio.value=20;lim.attack.value=.003;lim.connect(out);out=lim;
  const t0=ac.currentTime+.15;
  playing=voiceBuf?[ac.createBufferSource()].map(n=>{n.buffer=voiceBuf;n.connect(out);n.start(t0);return n;}):bufs.map((b,i)=>{const n=ac.createBufferSource(),l=story.lines[i],eq=ac.createBiquadFilter(),g=ac.createGain();n.buffer=b;n.playbackRate.value=l.fx||1;
    eq.type='lowshelf';eq.frequency.value=260;eq.gain.value=/man$/.test(l.who)&&!/woman$/.test(l.who)?6:0;const [vol,treble,hz,depth,r0,r1]=(!l.neural&&ACT[l.emotion])||[1,0,0,0,1,1],hi=ac.createBiquadFilter(),at=t0+T.lines[i].start,end=t0+T.lines[i].end;
    hi.type='highshelf';hi.frequency.value=2500;hi.gain.value=treble;g.gain.value=vol;n.connect(eq).connect(hi).connect(g).connect(out);
    n.playbackRate.setValueAtTime((l.fx||1)*r0,at);n.playbackRate.linearRampToValueAtTime((l.fx||1)*r1,end);
    if(depth){const o=ac.createOscillator(),a=ac.createGain();o.frequency.value=hz;a.gain.value=depth;o.connect(a).connect(n.playbackRate);o.start(at);o.stop(end+.2);}
    if(/^old/.test(l.who)){const o=ac.createOscillator(),a=ac.createGain();o.frequency.value=6.5;a.gain.value=.028;o.connect(a).connect(n.playbackRate);o.start(t0+T.lines[i].start);o.stop(t0+T.lines[i].end+.2);}n.start(t0+T.lines[i].start);return n;});
  playing.push(...soundscape(ac,out,T.lines,story,t0,vr,custom),...score(ac,out,T,story,t0,vr,vp,custom));
  let last=-1;
  const loop=()=>{const t=ac.currentTime-t0; draw(Math.max(0,t)); const p=Math.floor(clamp(t/T.dur)*100);
    if(record&&p!==last)send('progress:'+(last=p));
    if(t<T.dur)raf=requestAnimationFrame(loop); else if(record)rec.stop();};
  loop();
}
window.OP={draw,load:(s,n)=>load(s,n).catch(e=>send('error:'+e)),run:r=>run(r).catch(e=>send('error:'+e))};
send('ready');
