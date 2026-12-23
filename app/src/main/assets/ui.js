const tall=()=>innerHeight>innerWidth,E=(h,p)=>{const d=document.createElement('div');d.innerHTML=h;const e=d.firstChild;p&&p.append(e);return e},css=E(`<style>
:root{--a:#f5b45c;--c:#eee6da;--k:#121416}
body{font-family:system-ui,sans-serif}button{border-radius:8px;background:#1c1e21;border:1px solid #34373c;transition:transform .12s}button:active{transform:scale(.93)}
#tc,#tt{display:none}#info{top:52px;border-radius:8px;border:1px solid #34373c}
#hud{position:fixed;top:6px;left:8px;right:64px;display:flex;gap:5px;overflow-x:auto}#hud button{flex:1;white-space:nowrap;padding:5px 8px;color:var(--a)}
#meter{top:auto;bottom:150px;right:96px}
#nav{position:fixed;z-index:2;display:flex;gap:4px;background:#1c1e21;padding:5px;border-radius:14px}#nav button{border:0;flex:1}#nav .on{background:#34302a;color:var(--a)}
.pg{position:fixed;inset:0;z-index:1;background:var(--k);overflow:auto;padding:14px 12px 90px;visibility:hidden;opacity:0;transform:translateX(40px);transition:.35s cubic-bezier(.2,.8,.2,1)}.pg.on{visibility:visible;opacity:1;transform:none}
.gr{display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:8px}.cd{background:#1c1e21;border:1px solid #34373c;border-radius:12px;padding:12px;transition:.2s}.cd b{display:block;margin-bottom:4px}.cd.sel{border-color:var(--a)}
.cd input[type=range]{width:100%;accent-color:var(--a)}textarea,.pg input[type=text]{width:100%;background:#000;color:#9fe3b4;border:1px solid #34373c;border-radius:8px;padding:8px;font:12px monospace;user-select:text;margin:6px 0}
@media(orientation:portrait){#nav{left:8px;right:8px;bottom:8px}#dock{right:0;bottom:152px}#side{top:auto;left:0;right:0;bottom:64px;width:auto;height:84px;flex-direction:row}#rec{display:none}#still{width:72px;height:72px;border-radius:50%;background:var(--c);color:#000;border:6px double #000}#meter{bottom:240px;right:10px}canvas{bottom:240px!important;top:48px!important;height:calc(100% - 288px)!important}#grid{top:48px;height:calc(100% - 288px)}}
@media(orientation:landscape){#still{display:none}#nav{left:6px;top:50px;flex-direction:column}#info{left:92px}#dock{left:92px}.pg{padding-left:100px}#hud{left:92px}}
</style>`,document.head);
// effect: name, knob A, knob B, default A, default B, GLSL
const F=[
['VHS tracking','Wobble','Noise',.3,.2,'q.x+=sin(q.y*40.+t*9.)*.008*a+step(.97,fract(q.y*3.-t))*.03*a;c=s(q);c+=(r(q)-.5)*b*.4;'],
['Zoom blur','Amount','Centre height',.4,.5,'for(int i=1;i<8;i++)c+=s(mix(q,vec2(.5,b),float(i)*.02*a));c/=8.;'],
['Tilt shift','Blur','Focus height',.5,.5,'float m=smoothstep(.08,.35,abs(u.y-b))*a*.012;c=(c+s(q+m)+s(q-m)+s(q+vec2(m,-m))+s(q+vec2(-m,m)))/5.;'],
['Bloom','Glow','Threshold',.5,.6,'vec3 g=vec3(0);for(int i=0;i<8;i++){float n=float(i)*.785;g+=max(s(q+vec2(cos(n),sin(n))*.012).rgb-b,0.);}c.rgb+=g*a*.4;'],
['Anamorphic flare','Strength','Threshold',.5,.7,'float f=0.;for(int i=-8;i<=8;i++)f+=max(dot(s(q+vec2(float(i)*.02,0)).rgb,vec3(.33))-b,0.);c.rgb+=f*a*.25*vec3(.2,.5,1.);'],
['Teal and orange','Amount','Balance',.6,.5,'float l=dot(c.rgb,vec3(.33));c.rgb=mix(c.rgb,c.rgb*mix(vec3(.6,1.05,1.2),vec3(1.25,1.,.7),smoothstep(b-.3,b+.3,l)),a);'],
['Bleach bypass','Amount','Contrast',.6,.3,'float l=dot(c.rgb,vec3(.3,.59,.11));c.rgb=mix(c.rgb,(mix(c.rgb,vec3(l),.7)-.5)*(1.+b)+.5,a);'],
['Day for night','Darkness','Blue',.6,.5,'float l=dot(c.rgb,vec3(.3,.59,.11));c.rgb=mix(c.rgb,l*(1.-a*.5)*vec3(1.-b*.5,1.-b*.2,1.+b*.4),a);'],
['Duotone','Amount','Hue',.8,.6,'float l=dot(c.rgb,vec3(.3,.59,.11));vec3 h=.5+.5*cos(6.283*(b+vec3(0,.67,.33)));c.rgb=mix(c.rgb,mix(h*.15,1.-h*.2,l),a);'],
['Light leak','Strength','Speed',.5,.3,'float d=distance(u,vec2(.5+.55*sin(t*b*3.),.8));c.rgb+=vec3(1.,.4,.1)*smoothstep(.6,0.,d)*a;'],
['Projector flicker','Amount','Speed',.3,.5,'c.rgb*=1.+sin(t*(20.+b*60.))*a*.2;'],
['Iris mask','Closed','Softness',.3,.3,'c.rgb*=1.-smoothstep(1.-a,1.-a+b+.01,length(u-.5)*1.5);']];
const get2=k=>{try{return JSON.parse(localStorage[k])||{}}catch(e){return{}}};
let fxs=get2('fx'),presets=get2('presets'),code=null,run=0,err='',live=null,prog=null,key='';
F.forEach(f=>fxs[f[0]]=fxs[f[0]]||{on:0,a:f[3],b:f[4]});
const t3=gl.createTexture();gl.activeTexture(33987);gl.bindTexture(3553,t3);for(const[k,w]of[[10240,9729],[10241,9729],[10242,33071],[10243,33071]])gl.texParameteri(3553,k,w);
function custom(base){const v={...base,fx:JSON.parse(JSON.stringify(fxs)),pixel:''};if(run)try{run(v,performance.now()/1000,{index:cam,name:C[cam][0],format:C[cam][1]});err=''}catch(e){err=e.message}return live=v}
function build(on,pixel){const p=gl.createProgram();gl.attachShader(p,sh(35633,'attribute vec2 p;varying vec2 u;void main(){u=p*.5+.5;gl_Position=vec4(p,0,1);}'));
 const f=sh(35632,'precision mediump float;varying vec2 u;uniform sampler2D F;uniform float t;'+on.map((x,i)=>`uniform vec2 k${i};`).join('')+'vec4 s(vec2 x){return texture2D(F,x);}float r(vec2 x){return fract(sin(dot(x,vec2(12.9,78.2))+t)*43758.5);}void main(){vec2 q=u;vec4 c=s(q);'+on.map((x,i)=>`{float a=k${i}.x,b=k${i}.y;${x[5]}}`).join('')+`{${pixel}}gl_FragColor=vec4(c.rgb,1);}`);
 gl.attachShader(p,f);gl.linkProgram(p);if(!gl.getProgramParameter(p,35714)){err=gl.getShaderInfoLog(f);return null}return p}
function fx(now){const on=F.filter(f=>live.fx[f[0]]&&live.fx[f[0]].on),px=live.pixel||'';if(!on.length&&!px)return;
 const k=on.map(f=>f[0])+px;if(k!=key){key=k;prog&&gl.deleteProgram(prog);prog=build(on,px)}if(!prog)return;
 gl.useProgram(prog);gl.activeTexture(33987);gl.copyTexImage2D(3553,0,6408,0,0,cv.width,cv.height,0);const L=n=>gl.getUniformLocation(prog,n);
 gl.uniform1i(L('F'),3);gl.uniform1f(L('t'),(now/1000)%100);on.forEach((f,i)=>gl.uniform2f(L('k'+i),+live.fx[f[0]].a,+live.fx[f[0]].b));gl.drawArrays(4,0,3);gl.useProgram(pr)}
const hud=E('<div id=hud></div>',document.body),nav=E('<div id=nav></div>',document.body),pages={};
function go(n){for(const k in pages)pages[k].classList.toggle('on',k==n);[...nav.children].forEach(b=>b.classList.toggle('on',b.textContent==n));if(pages[n])render[n](pages[n])}
['Camera','Archive','Effects','Lab','Code'].forEach(n=>{E(`<button>${n}</button>`,nav).onclick=()=>go(n);if(n!='Camera')pages[n]=E('<div class=pg></div>',document.body)});
const card=(g,h,sel,fn)=>{const d=E(`<div class="cd${sel?' sel':''}">${h}</div>`,g);if(fn)d.onclick=fn;return d},head=(p,t)=>{p.innerHTML=`<h2>${t}</h2><div class=gr></div>`;return p.lastChild};
const render={
Archive:p=>{const g=head(p,'Camera archive');C.forEach((c,i)=>card(g,`<b>${c[0]}</b>${c[1]}, ${c[2]}:1`,i==cam,()=>{mode=0;cam=i;fill();go('Camera')}))},
Lab:p=>{const g=head(p,'Shot lab');T.forEach((x,i)=>card(g,`<b>${x[0]}</b>${x[1]}`,i==tech,()=>{mode=1;pick(i);fill();go('Camera')}))},
Effects:p=>{const g=head(p,'Effects');F.forEach(f=>{const o=fxs[f[0]],d=card(g,`<b>${f[0]}</b><button>${o.on?'On':'Off'}</button>`,o.on),save=()=>localStorage.fx=JSON.stringify(fxs);
 d.querySelector('button').onclick=()=>{o.on=o.on?0:1;save();render.Effects(p)};
 ['a','b'].forEach((k,j)=>{d.append(f[1+j]);const r=E('<input type=range min=0 max=1 step=.01>',d);r.value=o[k];r.oninput=()=>{o[k]=+r.value;save()}})})},
Code:p=>{p.innerHTML=`<h2>Code presets</h2><p>JavaScript only. Paste only code you trust.</p><button id=sm>Copy sample for AI</button><textarea id=src rows=12></textarea><input type=text id=nm placeholder="Preset name"><button id=ap>Save and apply</button> <button id=off>Turn off</button><p id=st></p><div class=gr></div>`;
 const q=s=>p.querySelector(s),apply=s=>{try{run=Function('v','t','cam',s);err='';key='';q('#st').textContent='Applied. Open Camera to see it.'}catch(e){q('#st').textContent=e.message}};
 q('#src').value=sample();q('#sm').onclick=()=>{q('#src').value=sample();q('#src').select();document.execCommand('copy');q('#st').textContent='Sample copied.'};
 q('#ap').onclick=()=>{const n=q('#nm').value.trim()||'My effect',s=q('#src').value;presets[n]=s;localStorage.presets=JSON.stringify(presets);render.Code(p);p.querySelector('#src').value=s;p.querySelector('#ap').blur();try{run=Function('v','t','cam',s);key='';p.querySelector('#st').textContent=n+' saved and applied.'}catch(e){p.querySelector('#st').textContent=e.message}};
 q('#off').onclick=()=>{run=0;key='';err='';q('#st').textContent='Preset off.'};if(err)q('#st').textContent=err;
 for(const n in presets){const d=card(q('.gr'),'<b></b><button>Delete</button>',0,()=>{q('#src').value=presets[n];q('#nm').value=n;apply(presets[n])});d.querySelector('b').textContent=n;d.querySelector('button').onclick=e=>{e.stopPropagation();delete presets[n];localStorage.presets=JSON.stringify(presets);render.Code(p)}}}};
const sample=()=>`// RetroReel preset. Ask your AI: "Edit this to make a ___ look. Keep the same format."
// This is a JavaScript function body, run every frame with (v, t, cam).
// t = seconds. cam = {index, name, format}. No imports, no loops that never end.
// Variables: v.fps 4-30, v.res 480|720|1080|2160, v.ex -2..2, v.grain 0..0.4, v.ap 0..1,
// v.zoom 1..4, v.shake 0..10, v.trail 0..0.92, v.whip 0..3, v.iso -1(off) or hue 0..1,
// v.holes v.burn v.scr v.flash v.slip v.vhs = 0 or 1
// Effects: v.fx["NAME"] = {on:1, a:0..1, b:0..1}
${F.map(f=>`//   "${f[0]}": a=${f[1]}, b=${f[2]}`).join('\n')}
// v.pixel = optional GLSL ES 1.0. Edit vec4 c; u = screen position 0..1; t = time;
//   s(uv) reads the picture; r(uv) gives noise. Write decimals like 1.0
// Cameras (cam.index): ${C.map((c,i)=>i+' '+c[0]).join('; ')}

v.grain = 0.15;
v.ex = Math.sin(t) * 0.2;
v.fx["Bloom"] = {on:1, a:0.6, b:0.55};
if (cam.index < 16) v.scr = 1;
v.pixel = "c.rgb *= vec3(1.05, 1.0, 0.9);";
`;
function chips(){const c=C[cam];hud.innerHTML='';[c[0],(S.fps||c[3])+' fps',S.res+'p',c[2]+':1','Studio'].forEach(x=>E(`<button>${x}</button>`,hud).onclick=()=>$('studio').click())}
setInterval(()=>{if(!hud.matches(':active'))chips();if(err)$('meter').textContent='Preset error: see Code page'},1000);
let was=tall();addEventListener('resize',()=>{if(tall()==was)return;was=tall();if(mr&&mr.state=='recording')$('rec').click();open()});
go('Camera');
