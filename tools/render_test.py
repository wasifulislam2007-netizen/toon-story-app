import shutil,subprocess,time,base64,io,os
from playwright.sync_api import sync_playwright
from PIL import Image
here=os.path.dirname(os.path.abspath(__file__)); eng=os.path.join(here,'..','assets','engine') if here.endswith('tools') else 'toon_story/assets/engine'
import tempfile,wave,math,struct
srv=tempfile.mkdtemp(); shutil.copytree(eng,srv,dirs_exist_ok=True); os.makedirs(srv+'/a',exist_ok=True)
for i in range(3):
    w=wave.open(f'{srv}/a/{i}','wb'); w.setparams((1,2,16000,0,'NONE',''))
    w.writeframes(b''.join(struct.pack('<h',int(9000*math.sin(n/6)*(abs(math.sin(n/2500)) if 3000<n<29000 else 0))) for n in range(32000))); w.close()
h=subprocess.Popen(['python3','-m','http.server','8766','-d',srv],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); time.sleep(1)
c=[{'id':'a','who':'woman','x':310},{'id':'b','who':'man','x':770}]
L=[{'text':'আমি বাবা মামা পুতুল ওই নীল আকাশ','bg':'park','cast':c,'speaker':'a','emotion':'happy','shot':'close'},{'text':'এটা তুমি কী করলে','bg':'park','cast':c,'speaker':'b','emotion':'angry','shot':'wide'},{'text':'হায় হায় <gasp> সব শেষ','bg':'home','cast':c,'speaker':'a','emotion':'shock','shot':'wide'}]
sheet=Image.new('RGB',(1350,960))
with sync_playwright() as p:
    b=p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required']); g=b.new_page(); errs=[]; g.on('pageerror',lambda e:errs.append(str(e)))
    g.add_init_script("window.msgs=[];window.app={postMessage:m=>msgs.push(m)}"); g.goto('http://localhost:8766/index.html'); g.wait_for_function('window.OP')
    g.evaluate('s=>OP.load(s,3)',{'lang':'bn','lines':L})
    for n,t in enumerate([1.7,1.82,1.96,2.1,2.24,.4,3.6,6.0,7.0,8.0]):
        u=g.evaluate("t=>{OP.draw(t);return document.getElementById('cv').toDataURL()}",t)
        sheet.paste(Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGB').resize((270,480)),(n%5*270,n//5*480))
    print(g.evaluate('''async()=>{const A=await import('./audio.js'),out=[];for(const bg of 'jhalmuri fuchka cha market mall corporate office boss meeting reception classroom home hospital park mountain beach day dusk night'.split(' ')){const ac=new OfflineAudioContext(1,44100*3,44100);A.soundscape(ac,ac.destination,[{start:0,end:2.2}],{lines:[{bg}]},0,.15,{});const d=(await ac.startRendering()).getChannelData(0);const pk=d.reduce((m,v)=>Math.max(m,Math.abs(v)),0);if(!(pk>.005&&pk<.9))out.push([bg,pk])}return 'bad ambience: '+JSON.stringify(out)}'''))
    g.evaluate('OP.run(false)'); time.sleep(4)
    print('errors',errs,[m for m in g.evaluate('msgs') if 'error' in m])
h.kill(); sheet.save('/tmp/face.png')
