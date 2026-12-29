import {ctx,W} from './core/lib.js';
import * as K from './core/kit.js';
const INK='#231A2B';
const R=(x,y,w,h,c,l=4)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h);if(l){ctx.strokeStyle=INK;ctx.lineWidth=l;ctx.strokeRect(x,y,w,h);}};
const C=(x,y,r,c,ry=r)=>{ctx.beginPath();ctx.ellipse(x,y,r,ry,0,0,7);ctx.fillStyle=c;ctx.fill();};
const P=(c,...a)=>{ctx.beginPath();for(let i=0;i<a.length;i+=2)ctx.lineTo(a[i],a[i+1]);ctx.closePath();ctx.fillStyle=c;ctx.fill();};
const X=(s,x,y,z=40,c=INK)=>K.text(s,x,y,z,c);
const ground=(y,c)=>R(-300,y,W+600,900,c,0);
const jar=(x,y,c,n)=>{R(x,y,86,110,'#E8F6FA');R(x+6,y+35,74,69,c,0);R(x+10,y-18,66,18,'#D5382B');X(n,x+43,y+75,24,'#FFF');};
const pile=(x,y,c)=>{for(let r=0;r<4;r++)for(let i=0;i<6-r;i++)C(x+i*34+r*17,y-r*26,19,c);};
const awning=(x,y,w,c)=>{for(let i=0;i<w/60;i++)P(i%2?'#FFF':c,x+i*60,y,x+i*60+60,y,x+i*60+60,y+75,x+i*60+30,y+95,x+i*60,y+75);};
const stool=(x,y)=>{R(x,y,120,26,'#C0392B');R(x+10,y+26,16,70,'#922B21');R(x+94,y+26,16,70,'#922B21');};
const bin=(x,y)=>{P('#3E8E5A',x,y,x+110,y,x+95,y+130,x+15,y+130);R(x-8,y-18,126,20,'#2E6B44');X('ডাস্টবিন',x+55,y+65,22,'#FFF');};
const litter=()=>{for(const [x,y] of [[470,1350],[560,1365],[780,1345],[850,1370]]){P('#E9DFC3',x,y,x+55,y-18,x+38,y+16);C(x+52,y-4,5,'#C89B3C');}};
const cart=(name,c)=>{R(300,840,16,330,'#7C5231');R(764,840,16,330,'#7C5231');awning(270,780,540,c);R(350,875,380,70,'#FFF6E3');X(name,540,912,42,'#C0392B');
  R(290,1140,500,150,c);R(280,1125,520,26,'#8A5B3A');for(const x of [370,710]){C(x,1300,62,INK);C(x,1300,46,'#BBB');C(x,1300,12,INK);}};
const tree=(x,y)=>{R(x-14,y-170,28,170,'#7C5231');for(const [a,b] of [[0,-220],[-55,-180],[55,-180]])C(x+a,y+b,70,'#4E9A57');};
export function scene(bg,t){
  const sky=()=>{if(bg!=='beach'&&bg!=='mountain')return K.sky({time:'day',t});const g=ctx.createLinearGradient(0,0,0,1200);g.addColorStop(0,'#6FC3EE');g.addColorStop(1,'#DDF3FB');ctx.fillStyle=g;ctx.fillRect(-300,-300,W+600,1600);C(850,330,70,'#FFD54A');};
  if(bg==='jhalmuri'||bg==='fuchka'||bg==='cha'){
    sky();tree(100,1200);tree(990,1200);ground(1200,'#B9AFA3');R(-300,1430,W+600,500,'#55515C',0);
    return ()=>{
      if(bg==='jhalmuri'){cart('ঝালমুড়ি','#E67E22');['চানাচুর','ছোলা','বাদাম','মসলা'].forEach((n,i)=>jar([292,380,612,700][i],1030,['#D9A23A','#B9854C','#A0623A','#C0392B'][i],n));
        P('#E7D8B1',790,1290,800,1150,860,1130,920,1150,935,1290);X('মুড়ি',862,1220,34);for(let i=0;i<5;i++){R(305+i*48,1165,40,62,['#E74C3C','#F1C40F','#27AE60'][i%3]);}}
      else if(bg==='fuchka'){cart('ফুচকা হাউস','#8E44AD');R(296,985,170,140,'#DFF3F8');for(let r=0;r<4;r++)for(let i=0;i<5-r;i++)C(318+i*31+r*15,1105-r*28,16,'#D99A3D');
        C(640,1095,62,'#7B5A2E',34);X('টক',640,1095,24,'#FFF');C(740,1100,42,'#E8D27A',26);X('তেঁতুল · আলু · ধনেপাতা',540,1215,28,'#FFF');}
      else{cart('চা স্টল','#2E86C1');C(400,1070,60,'#9AA3AE',52);P('#9AA3AE',450,1060,510,1020,455,1090);for(let i=0;i<4;i++){R(500+i*45,1085,32,40,'#FFF');R(504+i*45,1095,24,26,'#B5651D',0);}jar(690,1015,'#D9A23A','বিস্কুট');for(let i=0;i<5;i++)C(330+i*26,975,12,'#F4D03F',34);}
      stool(120,1300);bin(920,1250);litter();};
  }
  if(bg==='market'){sky();R(-300,620,W+600,600,'#D8C3A5',0);ground(1200,'#A8947A');
    [['সবজি','#27AE60'],['ফল','#D5382B'],['মাছ','#2E86C1']].forEach(([n,c],i)=>{const x=20+i*360;R(x,760,330,440,'#8A5B3A');awning(x,740,300,c);R(x+60,850,210,60,'#FFF6E3');X(n,x+165,882,40);});
    return ()=>{for(let i=0;i<3;i++)R(20+i*360,1170,330,130,'#A9713F');pile(50,1165,'#E74C3C');pile(230,1165,'#6C3483');pile(400,1165,'#F39C12');pile(580,1165,'#7DCE4A');
      for(let i=0;i<5;i++){const y=1180+i*22;C(860,y,85,'#AEC6CF',13);P('#AEC6CF',935,y,975,y-14,975,y+14);C(810,y-3,4,INK);}litter();};}
  if(bg==='mall'){R(-300,-300,W+600,1500,'#EEF2F7',0);ground(1200,'#D9D4CC');for(let i=-3;i<12;i++)R(i*140,1200,4,700,'#BBB5AC',0);
    X('সিটি শপিং মল',540,330,70,'#2C3E50');for(const [y,a] of [[420,['মোবাইল','বই','খেলনা']],[780,['পোশাক','জুতা','গয়না']]])a.forEach((n,i)=>{const x=30+i*350;R(x,y,320,320,'#BFE6F5');R(x,y,320,66,'#34495E');X(n,x+160,y+34,38,'#FFF');
      for(let k=0;k<3;k++){const px=x+55+k*100;if(n==='পোশাক'){C(px,y+120,22,'#E0B58F');P(['#E74C3C','#3498DB','#F1C40F'][k],px-38,y+145,px+38,y+145,px+28,y+270,px-28,y+270);}
        else if(n==='জুতা'){C(px,y+240,40,'#6E2C00',18);C(px,y+150,40,'#222',18);}else if(n==='গয়না'){ctx.beginPath();ctx.arc(px,y+180,32,0,7);ctx.strokeStyle='#D4AC0D';ctx.lineWidth=9;ctx.stroke();}
        else if(n==='মোবাইল'){R(px-28,y+130,56,110,'#222');R(px-21,y+142,42,82,'#5DADE2',0);}else if(n==='বই'){for(let b=0;b<3;b++)R(px-35,y+130+b*55,70,42,['#C0392B','#27AE60','#8E44AD'][b]);}
        else{C(px,y+170,34,'#C68642');C(px,y+235,42,'#C68642');C(px-24,y+142,14,'#C68642');C(px+24,y+142,14,'#C68642');}}});return ()=>{};}
  if(bg==='corporate'){R(-300,-300,W+600,1300,'#E9EEF4',0);ground(1000,'#C9BFB2');
    for(const x of [40,390,740]){R(x,260,300,330,'#BFE3F5',8);for(let i=0;i<5;i++)R(x+14+i*56,470-((i*47+x)%110),44,115+((i*47+x)%110),'#8FB3CF',0);R(x+146,260,8,330,'#2C3E50',0);}
    R(330,120,420,90,'#2C3E50');X('কর্পোরেট অফিস',540,167,44,'#FFF');
    const SH=['#2874A6','#8E44AD','#16A085','#C0392B','#D4AC0D','#34495E','#E67E22','#2E8B57'];
    [[760,200],[980,235]].forEach(([top,h],r)=>[140,405,672,940].forEach((x,i)=>{const n=r*4+i,w=Math.sin(t*14+n*2)*9;
      K.person({x:x-32,y:top+h*.42,h,t:t+n,mood:n%3?'calm':'think',shirt:SH[n],pants:'#333',skin:['#C98B62','#A86B45','#E0AC85'][n%3],hair:['short','bun','side','long'][n%4],glasses:n%3===0,
        arms:{L:[30,75+w],R:[30,75-w]},blink:(t+n*.7)%3.3<.12?1:0});
      R(x-108,top,216,22,'#B97F48');R(x-98,top+22,196,82,'#8A5B3A');R(x+38,top-16,14,16,'#555',0);R(x+4,top-82,92,66,'#222');R(x+11,top-75,78,52,'#5DADE2',0);
      for(let k=0;k<3;k++)R(x+17,top-68+k*15,24+((n*13+k*17+Math.floor(t*3))%40),6,'#FFF',0);R(x-62,top-8,62,9,'#444',0);}));
    return ()=>{};}
  if(bg==='beach'){sky();R(-300,800,W+600,400,'#2E9CCA',0);for(let r=0;r<5;r++)for(let i=-2;i<11;i++)C(i*130+Math.sin(t+r)*40,850+r*70,50,'#8FD3EE',7);
    ground(1150,'#F2D79B');for(let i=-2;i<14;i++)C(i*95+Math.sin(t*1.5)*20,1150,62,'#FFF',16);P('#8E5B3A',420,900,640,900,600,945,460,945);P('#FFF',530,760,530,890,620,890);
    R(150,800,12,450,'#7C5231');P('#E74C3C',20,830,156,720,292,830);P('#FFF',100,830,156,720,212,830);
    R(985,620,30,620,'#8B6B42');for(const [a,b] of [[-170,60],[-130,-70],[0,-120],[-190,-10]])P('#2E8B57',1000,620,1000+a,620+b,1000+a*.5,620+b*.4+50);
    return ()=>{for(const [x,y] of [[240,1350],[700,1330],[900,1370]]){C(x,y,24,'#F5B7B1',16);}R(330,1290,220,70,'#48C9B0');};}
  if(bg==='mountain'){sky();P('#8EA9C1',-300,1100,150,420,600,1100);P('#6E8CA8',250,1100,700,300,1250,1100);P('#FFF',150,420,80,526,150,500,225,526);P('#FFF',700,300,600,478,700,430,810,478);
    ground(1050,'#7DB46C');P('#5DADE2',600,1050,660,1050,520,1250,820,1700,520,1700,360,1250);
    for(const x of [60,190,300,860,1000]){R(x-10,1100,20,70,'#6E4B2A',0);for(let i=0;i<3;i++)P('#2F6B45',x-85+i*14,1120-i*75,x,990-i*75,x+85-i*14,1120-i*75);}
    for(let i=0;i<4;i++)X('⌒⌒',(t*60+i*170)%1200-60,420+i*45,40);
    return ()=>{for(const x of [150,330,880]){C(x,1340,55,'#8F8F99',30);C(x+80,1360,9,'#F1C40F');}};}
  const room=(wall,floor)=>{R(-300,-300,W+600,1500,wall,0);ground(1180,floor);};
  const win=(x,y)=>{R(x,y,300,330,'#BFE3F5',8);R(x+146,y,8,330,INK,0);};
  const sign=(n,c)=>{R(300,330,480,100,c);X(n,540,382,48,'#FFF');};
  if(bg==='boss'){room('#D9C8AE','#8B6A4F');win(60,480);R(720,480,300,600,'#7C5231');for(let r=0;r<4;r++)for(let i=0;i<7;i++)R(735+i*39,500+r*145,30,115,['#C0392B','#2874A6','#16A085','#D4AC0D'][(r+i)%4],2);sign('বসের কেবিন','#4A3328');
    return ()=>{R(390,1110,300,190,'#6E4428');R(370,1090,340,30,'#8A5B3A');R(490,1010,100,80,'#222');};}
  if(bg==='meeting'){room('#E4EBF2','#9AA5B1');sign('মিটিং রুম','#2C3E50');R(220,490,640,360,'#FFF',8);[120,190,150,260].forEach((h,i)=>R(300+i*130,810-h,80,h,'#3498DB'));
    for(const x of [120,400,680,900])R(x,960,110,220,'#34495E');return ()=>{R(60,1170,960,45,'#8A5B3A');R(120,1215,840,90,'#6E4428');for(const x of [200,520,800])R(x,1140,90,30,'#FFF');};}
  if(bg==='reception'){room('#F6EBDD','#B7A99A');sign('রিসেপশন','#16A085');C(540,620,90,'#FFF');X('১০:৩০',540,622,40);win(40,540);R(850,980,100,200,'#A0522D');for(const [a,b] of [[0,-60],[-50,0],[50,0]])C(900+a,960+b,55,'#3E8E5A');
    return ()=>{R(380,1100,320,200,'#16A085');R(360,1075,360,32,'#FFF6E3');};}
  if(bg==='home'){room('#F3D9C4','#A9714B');win(90,460);R(680,520,260,200,'#FFF6E3',14);C(810,620,55,'#E67E22');R(240,900,600,200,'#8E5B9E');R(200,1010,80,200,'#6F4480');R(800,1010,80,200,'#6F4480');R(240,1100,600,100,'#A36DB3');C(540,1340,380,'#D5653F',90);return ()=>{};}
  if(bg==='hospital'){room('#E8F6F3','#C8D6D3');sign('হাসপাতাল','#2E86C1');R(500,500,80,220,'#D5382B',0);R(430,570,220,80,'#D5382B',0);for(let i=0;i<5;i++)R(20+i*45,450,45,700,i%2?'#A9DDD3':'#8FCFC3',0);R(330,1040,480,90,'#FFF');R(330,980,120,70,'#D6EAF8');R(330,1120,480,30,'#7F8C8D');return ()=>{};}
  if(bg==='park'){K.sky({time:'day',t});ground(1150,'#7DB46C');for(const x of [90,330,800,1010])tree(x,1160);P('#D9C6A0',430,1150,650,1150,900,1700,180,1700);R(380,1040,320,30,'#8A5B3A');R(380,1090,320,40,'#B97F48');R(400,1130,20,80,INK,0);R(660,1130,20,80,INK,0);return ()=>{};}
  return null;
}
export function ambient(ac,out,lines,story,t0){
  const b=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  const n=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain(),lfo=ac.createOscillator(),lg=ac.createGain(),all=[n,lfo];
  n.buffer=b;n.loop=true;f.type='bandpass';f.Q.value=.6;g.gain.value=0;lfo.frequency.value=.18;lfo.connect(lg).connect(g.gain);n.connect(f).connect(g).connect(out);
  const A={beach:[500,.07,.05],mountain:[900,.03,.02],market:[700,.06,0],mall:[1000,.03,0],jhalmuri:[600,.035,0],fuchka:[600,.035,0],cha:[600,.035,0],classroom:[400,.012,0]};
  story.lines.forEach((l,i)=>{const [hz,v,w]=A[l.bg]||[400,.015,0],at=t0+lines[i].start;f.frequency.setValueAtTime(hz,at);g.gain.setValueAtTime(v,at);lg.gain.setValueAtTime(w,at);
    if(['mountain','beach','jhalmuri','cha'].includes(l.bg))for(let k=0;k<3;k++){const o=ac.createOscillator(),e=ac.createGain(),s=at+.3+k*.16;o.frequency.setValueAtTime(2600,s);o.frequency.exponentialRampToValueAtTime(3800,s+.09);
      e.gain.setValueAtTime(.025,s);e.gain.exponentialRampToValueAtTime(.001,s+.11);o.connect(e).connect(out);o.start(s);o.stop(s+.12);all.push(o);}});
  n.start(t0);lfo.start(t0);return all;
}
