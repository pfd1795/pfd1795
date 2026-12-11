'use strict';
(function(){

const $=id=>document.getElementById(id);
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
function toast(msg,type){const t=document.createElement('div');t.className='toast'+(type?' '+type:'');t.setAttribute('role','status');t.setAttribute('aria-live','polite');t.textContent=msg;$('toasts').appendChild(t);setTimeout(()=>{t.style.opacity='0';t.style.transition='opacity .3s';setTimeout(()=>t.remove(),320);},2600);}
let lastErrToast=0;
window.addEventListener('error',e=>{const n=Date.now();if(n-lastErrToast>1500){lastErrToast=n;toast('Error: '+e.message,'err');}});
function download(name,blob){try{const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},800);}catch(e){toast('No se pudo descargar','err');}}
function ab2b64(ab){const u=new Uint8Array(ab);let s='';for(let i=0;i<u.length;i+=8192){s+=String.fromCharCode.apply(null,u.subarray(i,i+8192));}return btoa(s);}
function b642ab(s){const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u.buffer;}
function hex2rgb(h){const n=parseInt(h.slice(1),16);return[(n>>16)&255,(n>>8)&255,n&255];}

const TRACKS=[
 {id:'kick', n:'KICK',  c:'#ff2d78'},{id:'snare',n:'SNARE', c:'#ff5e3a'},
 {id:'clap', n:'CLAP',  c:'#ff9f3a'},{id:'chh',  n:'CH HAT',c:'#ffd23a'},
 {id:'ohh',  n:'OP HAT',c:'#c8ff3a'},{id:'crash',n:'CRASH', c:'#3aff8e'},
 {id:'ride', n:'RIDE',  c:'#3affc8'},{id:'tomL', n:'TOM LO',c:'#38c8ff'},
 {id:'tomM', n:'TOM MID',c:'#3878ff'},{id:'tomH',n:'TOM HI',c:'#8a70ff'},
 {id:'perc', n:'PERC',  c:'#c85cff'},{id:'fx',   n:'FX',    c:'#ff5cd0'}];
const NOTE_NAMES=['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'];
const SYNTH_PRESETS={
 SYNTH:{wave:'sawtooth',a:.01,d:.2,s:.5,r:.3,cut:8000,q:1},
 BASS:{wave:'sawtooth',a:.005,d:.15,s:.3,r:.1,cut:700,q:4},
 LEAD:{wave:'square',a:.005,d:.25,s:.4,r:.15,cut:9000,q:2},
 PAD:{wave:'sawtooth',a:.6,d:1,s:.8,r:1.2,cut:2400,q:.7}};
const LIB=[
 {id:'kick',label:'KICK',type:'drum'},{id:'snare',label:'SNARE',type:'drum'},
 {id:'clap',label:'CLAP',type:'drum'},{id:'chh',label:'HAT',type:'drum'},
 {id:'syn',label:'SYNTH C4',type:'note',midi:60,preset:'SYNTH'},
 {id:'bass',label:'BASS C2',type:'note',midi:36,preset:'BASS'},
 {id:'lead',label:'LEAD C6',type:'note',midi:84,preset:'LEAD'},
 {id:'pad',label:'PAD C3',type:'note',midi:48,preset:'PAD'}];
const KEYMAP={'a':0,'w':1,'s':2,'e':3,'d':4,'f':5,'t':6,'g':7,'y':8,'h':9,'u':10,'j':11,'k':12,'o':13,'l':14,'p':15,';':16};
const rng=(a,b,v)=>{const o=[];for(let i=a;i<=b;i++)o.push([i,v===undefined?.85:v]);return o;};
const st=(a,v)=>a.map(s=>[s,v===undefined?.85:v]);
const DEMOS={
 house:{bpm:124,swing:4,p:{kick:st([0,4,8,12]),clap:st([4,12],.9),chh:[[0,.5],[8,.5],[2,.7],[6,.7],[10,.7],[14,.7]],ohh:st([2,6,10,14],.8),perc:[[7,.5],[15,.5]]},roll:[[0,0],[0,6],[3,10],[5,12]]},
 techno:{bpm:132,swing:2,p:{kick:st([0,4,8,12]),clap:st([4,12],.8),chh:rng(0,15,.4),ohh:st([2,6,10,14],.8),perc:[[3,.6],[11,.6]],fx:[[0,.7]],tomM:[[14,.5]]},roll:[[4,0],[7,0],[4,6],[7,6],[4,10],[7,10]]},
 trap:{bpm:140,swing:0,p:{kick:[[0,1],[6,.9],[8,.8],[11,.9]],clap:st([4,12]),chh:[[0,.55],[2,.55],[4,.55],[6,.55],[8,.55],[10,.55],[12,.55],[14,.55],[3,.5],[7,.5],[13,.5],[15,.5]],ohh:[[5,.6],[13,.6]]},roll:[[0,0],[0,6],[3,11]]},
 hiphop:{bpm:92,swing:12,p:{kick:st([0,7,10]),snare:st([4,12]),chh:st([0,2,4,6,8,10,12,14],.55),ohh:[[14,.5]],perc:[[15,.4]]},roll:[[0,0],[3,7],[5,10]]},
 lofi:{bpm:76,swing:18,p:{kick:st([0,10]),snare:st([4,12]),chh:st([0,2,4,6,8,10,12,14],.35),ride:[[6,.4],[14,.4]]},roll:[[14,0],[17,0],[21,0],[12,8],[16,8],[19,8]]},
 dnb:{bpm:172,swing:0,p:{kick:[[0,1],[10,.9]],snare:st([4,12]),chh:st([0,2,4,6,8,10,12,14],.45),ohh:[[6,.6],[14,.6]],crash:[[0,.5]],perc:[[7,.4],[15,.4]]},roll:[[9,0],[9,8]]}};

function defaultState(){
 return {
  ver:1,bpm:120,swing:0,groove:0,steps:16,loopOn:true,loopStart:0,loopEnd:15,
  mode:'adv',kb:48,view:'seq',
  tracks:TRACKS.map(()=>({v:.8,p:0,m:false,s:false})),
  pattern:TRACKS.reduce((o,t)=>(o[t.id]=new Array(64).fill(0),o),{}),
  roll:Array.from({length:36},()=>new Array(64).fill(0)),
  mix:{synth:{v:.8,p:0,m:false,s:false},smp:{v:.85,p:0,m:false,s:false}},
  master:{v:.85,p:0},
  synth:{wave:'sawtooth',a:.01,d:.2,s:.5,r:.3,cut:8000,q:1,vol:.8},
  fx:{dist:0,lp:20000,hp:20,dT:.29,dFb:.35,dMix:.25,eT:.55,eFb:.4,eMix:.2,rv:.25,resoF:1200,resoQ:8,resoMix:0,comp:true,thr:-24,rat:4},
  pads:new Array(64).fill(null),
  auto:{vol:{arm:false,ev:[]},pan:{arm:false,ev:[]},filtro:{arm:false,ev:[]},tempo:{arm:false,ev:[]}}
 };
}
let state=defaultState();
const WAVES=['sine','square','sawtooth','triangle','noise'];
const VIEWS=['seq','pad','smp','syn','mix','fx','aut','viz','prj','sys'];
const CHANNEL_RANGES={v:[0,1],p:[-1,1]};
const MASTER_RANGES={v:[0,1.2],p:[-1,1]};
const SYNTH_RANGES={a:[.002,2],d:[.01,3],s:[0,1],r:[.02,4],cut:[40,20000],q:[.1,20],vol:[0,1]};
const FX_RANGES={dist:[0,1],lp:[40,20000],hp:[20,2560],dT:[.05,.8],dFb:[0,.85],dMix:[0,1],eT:[.2,1.5],eFb:[0,.85],eMix:[0,1],rv:[0,1],resoF:[100,8000],resoQ:[.5,20],resoMix:[0,1],thr:[-60,0],rat:[1,20]};
const AUTO_RANGES={vol:[0,1.2],pan:[-1,1],filtro:[40,20000],tempo:[40,300]};
function toNum(v,def,min,max){
 const n=typeof v==='number'||(typeof v==='string'&&v.trim()!=='')?Number(v):NaN;
 return Number.isFinite(n)?clamp(n,min,max):def;
}
function toBool(v,def){return typeof v==='boolean'?v:def;}
function mergeNums(def,src,ranges){
 const o={...def};
 for(const[k,[min,max]]of Object.entries(ranges))o[k]=toNum(src?.[k],def[k],min,max);
 return o;
}
function mergeChannel(def,src){return{...mergeNums(def,src,CHANNEL_RANGES),m:toBool(src?.m,def.m),s:toBool(src?.s,def.s)};}
function mergePad(p){
 if(!p||typeof p.id!=='string')return null;
 const lib=p.type==='lib'?LIB.find(l=>l.id===p.id):null;
 if(p.type!=='smp'&&!lib)return null;
 return{type:p.type,id:p.id,label:typeof p.label==='string'?p.label:lib?.label||'MUESTRA'};
}
function mergeState(st){
 const d=defaultState();
 const arr=(a,n,f)=>{const o=Array.isArray(a)?a.slice(0,n):[];while(o.length<n)o.push(typeof f==='function'?f():f);return o;};
 const cells=a=>arr(a,64,0).map(v=>toNum(v,0,0,1));
 const s={...d};
 s.pattern={};TRACKS.forEach(t=>{s.pattern[t.id]=cells(st.pattern?.[t.id]);});
 s.roll=arr(st.roll,36,()=>[]).map(cells);
 s.tracks=TRACKS.map((t,i)=>mergeChannel(d.tracks[i],st.tracks?.[i]));
 s.pads=arr(st.pads,64,null).map(mergePad);
 s.mix={synth:mergeChannel(d.mix.synth,st.mix?.synth),smp:mergeChannel(d.mix.smp,st.mix?.smp)};
 s.master=mergeNums(d.master,st.master,MASTER_RANGES);
 s.synth={...mergeNums(d.synth,st.synth,SYNTH_RANGES),wave:WAVES.includes(st.synth?.wave)?st.synth.wave:d.synth.wave};
 s.fx={...mergeNums(d.fx,st.fx,FX_RANGES),comp:toBool(st.fx?.comp,d.fx.comp)};
 s.auto={};
 for(const[l,[min,max]]of Object.entries(AUTO_RANGES)){
  const a=st.auto?.[l];
  s.auto[l]={arm:toBool(a?.arm,false),ev:Array.isArray(a?.ev)?a.ev.filter(e=>Number.isFinite(e?.step)&&Number.isFinite(e?.val)).map(e=>({step:clamp(e.step,0,64),val:clamp(e.val,min,max)})):[]};
 }
 s.steps=[16,32,64].includes(+st.steps)?+st.steps:d.steps;
 s.loopOn=toBool(st.loopOn,d.loopOn);
 s.loopStart=toNum(st.loopStart,0,0,s.steps-1);
 s.loopEnd=toNum(st.loopEnd,s.steps-1,s.loopStart,s.steps-1);
 s.bpm=toNum(st.bpm,d.bpm,40,300);s.swing=toNum(st.swing,d.swing,0,100);s.groove=toNum(st.groove,d.groove,0,100);
 s.kb=toNum(st.kb,d.kb,24,72);
 s.mode=st.mode==='beg'?'beg':d.mode;
 s.view=VIEWS.includes(st.view)?st.view:d.view;
 return s;
}

class DB{
 open(){return this.opening||=new Promise((res,rej)=>{if(!window.indexedDB)return rej(new Error('IndexedDB no disponible'));
  const r=indexedDB.open('nexus-groove',1);
  r.onupgradeneeded=e=>{const d=e.target.result;['projects','samples','recordings'].forEach(s=>{if(!d.objectStoreNames.contains(s))d.createObjectStore(s,{keyPath:'id'});});};
  r.onsuccess=e=>{this.db=e.target.result;res();};r.onerror=()=>rej(r.error||new Error('IDB error'));});}
 _tx(store,mode,fn){return new Promise((res,rej)=>{if(!this.db)return rej(new Error('DB cerrada'));
  const tx=this.db.transaction(store,mode),q=fn(tx.objectStore(store));
  tx.oncomplete=()=>res(q&&q.result);tx.onerror=()=>rej(tx.error);tx.onabort=()=>rej(tx.error||new Error('Transacción abortada'));});}
 put(st,v){return this._tx(st,'readwrite',o=>o.put(v));}
 get(st,id){return this._tx(st,'readonly',o=>o.get(id));}
 all(st){return this._tx(st,'readonly',o=>o.getAll());}
 del(st,id){return this._tx(st,'readwrite',o=>o.delete(id));}
 replaceAll(st,list){return this._tx(st,'readwrite',o=>{o.clear();list.forEach(v=>o.put(v));});}
}
const db=new DB();

class Engine{
 constructor(){this.ready=false;this.samples=new Map();this.live=new Map();this.lastRecBuffer=null;}
 init(){
  try{
   const AC=window.AudioContext||window.webkitAudioContext;
   if(!AC){toast('Web Audio no disponible en este navegador','err');return;}
   const c=this.ctx=new AC();
   this.sum=c.createGain();
   this.masterPan=c.createStereoPanner?c.createStereoPanner():c.createGain();
   this.dist=c.createWaveShaper();
   this.lp=c.createBiquadFilter();this.lp.type='lowpass';this.lp.frequency.value=state.fx.lp;this.lp.Q.value=.7;
   this.hp=c.createBiquadFilter();this.hp.type='highpass';this.hp.frequency.value=state.fx.hp;
   this.preSend=c.createGain();
   this.comp=c.createDynamicsCompressor();
   this.master=c.createGain();this.master.gain.value=state.master.v;
   this.analyser=c.createAnalyser();this.analyser.fftSize=2048;this.analyser.smoothingTimeConstant=.8;
   this.sum.connect(this.masterPan);this.masterPan.connect(this.dist);
   this.dist.connect(this.lp);this.lp.connect(this.hp);this.hp.connect(this.preSend);
   this.preSend.connect(this.comp);this.comp.connect(this.master);
   this.lim=c.createDynamicsCompressor();this.lim.threshold.value=-1;this.lim.knee.value=0;this.lim.ratio.value=20;this.lim.attack.value=.001;this.lim.release.value=.1;this.master.connect(this.lim);this.lim.connect(this.analyser);this.analyser.connect(c.destination);
   if(c.createChannelSplitter){this.split=c.createChannelSplitter(2);this.lim.connect(this.split);
    this.aL=c.createAnalyser();this.aR=c.createAnalyser();this.aL.fftSize=512;this.aR.fftSize=512;
    this.split.connect(this.aL,0);this.split.connect(this.aR,1);}
   this.dl=c.createDelay(2);this.dl.delayTime.value=state.fx.dT;
   this.dlFb=c.createGain();this.dlFb.gain.value=state.fx.dFb;
   this.dlWet=c.createGain();this.dlWet.gain.value=state.fx.dMix;
   this.preSend.connect(this.dl);this.dl.connect(this.dlFb);this.dlFb.connect(this.dl);this.dl.connect(this.dlWet);this.dlWet.connect(this.comp);
   this.ec=c.createDelay(2.5);this.ec.delayTime.value=state.fx.eT;
   this.ecFb=c.createGain();this.ecFb.gain.value=state.fx.eFb;
   this.ecWet=c.createGain();this.ecWet.gain.value=state.fx.eMix;
   this.preSend.connect(this.ec);this.ec.connect(this.ecFb);this.ecFb.connect(this.ec);this.ec.connect(this.ecWet);this.ecWet.connect(this.comp);
   this.conv=c.createConvolver();this.conv.buffer=this.makeIR(2.4,2.6);
   this.rvWet=c.createGain();this.rvWet.gain.value=state.fx.rv;
   this.preSend.connect(this.conv);this.conv.connect(this.rvWet);this.rvWet.connect(this.comp);
   this.reso=c.createBiquadFilter();this.reso.type='bandpass';this.reso.frequency.value=state.fx.resoF;this.reso.Q.value=state.fx.resoQ;
   this.resoWet=c.createGain();this.resoWet.gain.value=state.fx.resoMix;
   this.preSend.connect(this.reso);this.reso.connect(this.resoWet);this.resoWet.connect(this.comp);
   this.updateDist(state.fx.dist);
   this.comp.threshold.value=state.fx.comp?state.fx.thr:0;
   this.comp.ratio.value=state.fx.comp?state.fx.rat:1;
   this.comp.knee.value=30;this.comp.attack.value=.003;this.comp.release.value=.25;
   const nb=c.createBuffer(1,c.sampleRate*2,c.sampleRate),nd=nb.getChannelData(0);
   for(let i=0;i<nd.length;i++)nd[i]=Math.random()*2-1;
   this.noise=nb;
   this.ch={};
   TRACKS.forEach(t=>{this.ch[t.id]=this.mkChannel();});
   this.ch.synth=this.mkChannel();this.ch.smp=this.mkChannel();
   this.msDest=c.createMediaStreamDestination?c.createMediaStreamDestination():null;
   if(this.msDest)this.lim.connect(this.msDest);
   this.ready=true;
  }catch(e){toast('Error iniciando audio: '+e.message,'err');}
 }
 mkChannel(){
  const c=this.ctx,inG=c.createGain(),vol=c.createGain(),mute=c.createGain();
  let pan=c.createStereoPanner?c.createStereoPanner():c.createGain();
  const an=c.createAnalyser();an.fftSize=256;
  inG.connect(vol);vol.connect(mute);mute.connect(pan);pan.connect(an);an.connect(this.sum);
  return{in:inG,vol,mute,pan,an};
 }
 makeIR(sec,decay){
  const c=this.ctx,len=Math.floor(c.sampleRate*sec),buf=c.createBuffer(2,len,c.sampleRate);
  for(let ch=0;ch<2;ch++){const d=buf.getChannelData(ch);
   for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,decay);}
  return buf;
 }
 updateDist(amount){
  const k=amount*1.2,n=1024,curve=new Float32Array(n);
  for(let i=0;i<n;i++){const x=i/(n-1)*2-1;curve[i]=(1+k)*x/(1+k*Math.abs(x));}
  this.dist.curve=curve;this.dist.oversample='2x';
 }
 now(){return this.ctx?this.ctx.currentTime:0;}
 at(t){return Math.max(t,this.now()+.001);}
 resume(){if(this.ctx&&this.ctx.state==='suspended')this.ctx.resume().catch(()=>{});}
 playDrum(id,time,vel){
  if(!this.ready)return;time=this.at(time);vel=clamp(vel||.8,.05,1);
  const fn=this['d_'+id];if(fn)fn.call(this,time,vel);
 }
 _noiseSrc(t,dur){const s=this.ctx.createBufferSource();s.buffer=this.noise;s.start(t);s.stop(t+dur+.05);s.onended=()=>{try{s.disconnect();}catch(e){}};return s;}
 d_kick(t,v){const c=this.ctx,o=c.createOscillator(),g=c.createGain();
  o.type='sine';o.frequency.setValueAtTime(150,t);o.frequency.exponentialRampToValueAtTime(38,t+.12);
  g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+.42);
  o.connect(g);g.connect(this.ch.kick.in);o.start(t);o.stop(t+.45);o.onended=()=>{g.disconnect();o.disconnect();};}
 d_snare(t,v){const c=this.ctx,n=this._noiseSrc(t,.25),bp=c.createBiquadFilter(),g=c.createGain();
  bp.type='bandpass';bp.frequency.value=1800;bp.Q.value=.8;
  g.gain.setValueAtTime(v*.9,t);g.gain.exponentialRampToValueAtTime(.001,t+.2);
  n.connect(bp);bp.connect(g);g.connect(this.ch.snare.in);n.onended=()=>{try{n.disconnect();}catch(e){}g.disconnect();bp.disconnect();};
  const o=c.createOscillator(),g2=c.createGain();o.type='triangle';o.frequency.setValueAtTime(190,t);
  g2.gain.setValueAtTime(v*.6,t);g2.gain.exponentialRampToValueAtTime(.001,t+.11);
  o.connect(g2);g2.connect(this.ch.snare.in);o.start(t);o.stop(t+.13);o.onended=()=>{g2.disconnect();o.disconnect();};}
 d_clap(t,v){const c=this.ctx,n=this._noiseSrc(t,.3),bp=c.createBiquadFilter(),g=c.createGain();
  bp.type='bandpass';bp.frequency.value=1150;bp.Q.value=1.2;
  const g0=g.gain;g0.setValueAtTime(v,t);g0.exponentialRampToValueAtTime(.01,t+.03);
  g0.setValueAtTime(v*.7,t+.03);g0.exponentialRampToValueAtTime(.01,t+.06);
  g0.setValueAtTime(v*.9,t+.06);g0.exponentialRampToValueAtTime(.001,t+.28);
  n.connect(bp);bp.connect(g);g.connect(this.ch.clap.in);n.onended=()=>{try{n.disconnect();}catch(e){}g.disconnect();bp.disconnect();};}
 d_chh(t,v){const c=this.ctx,n=this._noiseSrc(t,.07),hp=c.createBiquadFilter(),g=c.createGain();
  hp.type='highpass';hp.frequency.value=7500;
  g.gain.setValueAtTime(v*.6,t);g.gain.exponentialRampToValueAtTime(.001,t+.05);
  n.connect(hp);hp.connect(g);g.connect(this.ch.chh.in);n.onended=()=>{try{n.disconnect();}catch(e){}g.disconnect();hp.disconnect();};}
 d_ohh(t,v){const c=this.ctx,n=this._noiseSrc(t,.45),hp=c.createBiquadFilter(),g=c.createGain();
  hp.type='highpass';hp.frequency.value=6800;
  g.gain.setValueAtTime(v*.55,t);g.gain.exponentialRampToValueAtTime(.001,t+.4);
  n.connect(hp);hp.connect(g);g.connect(this.ch.ohh.in);n.onended=()=>{try{n.disconnect();}catch(e){}g.disconnect();hp.disconnect();};}
 d_crash(t,v){const c=this.ctx,n=this._noiseSrc(t,1.3),hp=c.createBiquadFilter(),g=c.createGain();
  hp.type='highpass';hp.frequency.value=4500;
  g.gain.setValueAtTime(v*.55,t);g.gain.exponentialRampToValueAtTime(.001,t+1.2);
  n.connect(hp);hp.connect(g);g.connect(this.ch.crash.in);n.onended=()=>{try{n.disconnect();}catch(e){}g.disconnect();hp.disconnect();};}
 d_ride(t,v){const c=this.ctx,n=this._noiseSrc(t,.6),bp=c.createBiquadFilter(),g=c.createGain();
  bp.type='bandpass';bp.frequency.value=9200;bp.Q.value=1.6;
  g.gain.setValueAtTime(v*.4,t);g.gain.exponentialRampToValueAtTime(.001,t+.5);
  n.connect(bp);bp.connect(g);g.connect(this.ch.ride.in);n.onended=()=>{try{n.disconnect();}catch(e){}g.disconnect();bp.disconnect();};
  const o=c.createOscillator(),g2=c.createGain();o.type='sine';o.frequency.value=5200;
  g2.gain.setValueAtTime(v*.12,t);g2.gain.exponentialRampToValueAtTime(.001,t+.35);
  o.connect(g2);g2.connect(this.ch.ride.in);o.start(t);o.stop(t+.4);o.onended=()=>{g2.disconnect();o.disconnect();};}
 _tom(t,v,f,dec,dest){const c=this.ctx,o=c.createOscillator(),g=c.createGain();
  o.type='sine';o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*.5,t+dec*.6);
  g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+dec);
  o.connect(g);g.connect(dest);o.start(t);o.stop(t+dec+.05);o.onended=()=>{g.disconnect();o.disconnect();};}
 d_tomL(t,v){this._tom(t,v,105,.5,this.ch.tomL.in);}
 d_tomM(t,v){this._tom(t,v,165,.4,this.ch.tomM.in);}
 d_tomH(t,v){this._tom(t,v,225,.3,this.ch.tomH.in);}
 d_perc(t,v){const c=this.ctx,o=c.createOscillator(),bp=c.createBiquadFilter(),g=c.createGain();
  o.type='square';o.frequency.setValueAtTime(900,t);o.frequency.exponentialRampToValueAtTime(500,t+.06);
  bp.type='bandpass';bp.frequency.value=900;bp.Q.value=4;
  g.gain.setValueAtTime(v*.7,t);g.gain.exponentialRampToValueAtTime(.001,t+.07);
  o.connect(bp);bp.connect(g);g.connect(this.ch.perc.in);o.start(t);o.stop(t+.1);o.onended=()=>{g.disconnect();bp.disconnect();o.disconnect();};}
 d_fx(t,v){const c=this.ctx,o=c.createOscillator(),lp=c.createBiquadFilter(),g=c.createGain();
  o.type='sawtooth';o.frequency.setValueAtTime(180,t);o.frequency.exponentialRampToValueAtTime(1400,t+.5);
  lp.type='lowpass';lp.frequency.setValueAtTime(400,t);lp.frequency.exponentialRampToValueAtTime(6000,t+.5);
  g.gain.setValueAtTime(v*.4,t);g.gain.exponentialRampToValueAtTime(.001,t+.6);
  o.connect(lp);lp.connect(g);g.connect(this.ch.fx.in);o.start(t);o.stop(t+.65);o.onended=()=>{g.disconnect();lp.disconnect();o.disconnect();};}
 playNote(freq,time,vel,dur,preset){
  if(!this.ready)return null;
  const c=this.ctx,p=preset||state.synth;time=this.at(time);vel=clamp(vel*.9,.02,1);
  if(this.live.size>24){const first=this.live.keys().next().value;this._release(first,this.now()+.01);}
  const amp=c.createGain(),flt=c.createBiquadFilter();
  flt.type='lowpass';flt.frequency.value=clamp(p.cut,40,20000);flt.Q.value=clamp(p.q||.7,.001,30);
  let src;
  if(p.wave==='noise'){src=c.createBufferSource();src.buffer=this.noise;src.loop=true;}
  else{src=c.createOscillator();src.type=p.wave;src.frequency.value=freq;}
  const a=Math.max(.002,p.a),d=Math.max(.01,p.d),sus=clamp(p.s,0,1)*vel,r=Math.max(.02,p.r);
  amp.gain.setValueAtTime(0,time);
  amp.gain.linearRampToValueAtTime(vel,time+a);
  amp.gain.setTargetAtTime(sus,time+a,d/3);
  src.connect(flt);flt.connect(amp);amp.connect(this.ch.synth.in);
  const voice={off:t=>{try{const g=amp.gain;if(g.cancelAndHoldAtTime)g.cancelAndHoldAtTime(t);else{g.cancelScheduledValues(t);g.setValueAtTime(g.value,t);}g.setTargetAtTime(0,t,r/4);src.stop(t+r*1.5+.1);}catch(e){}},
               kill:()=>{try{src.disconnect();amp.disconnect();flt.disconnect();}catch(e){}}};
  if(dur!=null){
   const off=Math.max(time+dur,time+a);
   amp.gain.setTargetAtTime(0,off,r/3);
   try{src.stop(off+r+.3);}catch(e){}
   src.onended=()=>{voice.kill();};
  }else{
   src.onended=()=>{voice.kill();};
  }
  src.start(time);
  return voice;
 }
 noteOn(midi,vel){
  if(!this.ready)return;
  this._release(midi,this.now()+.005);
  const f=440*Math.pow(2,(midi-69)/12);
  const v=this.playNote(f,this.now(),vel||.9,null,null);
  if(v)this.live.set(midi,v);
 }
 noteOff(midi){this._release(midi,this.now()+.005);}
 _release(midi,t){const v=this.live.get(midi);if(v){v.off(t);this.live.delete(midi);}}
 panic(){const t=this.now()+.005;[...this.live.keys()].forEach(m=>this._release(m,t));}
 playSample(id,time,vel){
  const s=this.samples.get(id);if(!s||!this.ready)return;
  const src=this.ctx.createBufferSource();src.buffer=s.buffer;
  const g=this.ctx.createGain();g.gain.value=clamp(vel||.9,0,1);
  src.connect(g);g.connect(this.ch.smp.in);src.start(this.at(time));
  src.onended=()=>{try{src.disconnect();g.disconnect();}catch(e){}};
 }
 audible(st){return this.anySolo()?!!st.s:!st.m;}
 anySolo(){
  const arr=[...TRACKS.map((t,i)=>state.tracks[i]),state.mix.synth,state.mix.smp];
  return arr.some(ch=>ch.s);
 }
 applyMix(){
  if(!this.ready)return;const any=this.anySolo();if(this.ch.synth)this.ch.synth.in.gain.value=clamp(state.synth.vol,0,1);
  TRACKS.forEach((t,i)=>{
   const c=this.ch[t.id],st=state.tracks[i];if(!c)return;
   c.vol.gain.value=st.v;
   c.mute.gain.value=(any?(st.s?1:0):(st.m?0:1));
   if(c.pan.pan)c.pan.pan.value=st.p;
  });
  ['synth','smp'].forEach(k=>{const c=this.ch[k],st=state.mix[k];if(!c)return;
   c.vol.gain.value=st.v;c.mute.gain.value=(any?(st.s?1:0):(st.m?0:1));
   if(c.pan.pan)c.pan.pan.value=st.p;});
 }
 setMasterVolume(v,fromAuto){
  state.master.v=clamp(v,0,1.2);
  if(this.ready)this.master.gain.setTargetAtTime(state.master.v,this.now(),.015);
  if(!fromAuto)auto.record('vol',state.master.v);
  const el=document.querySelector('#mixMasterVol');if(el)el.value=state.master.v;
 }
 setMasterPan(v,fromAuto){
  state.master.p=clamp(v,-1,1);
  if(this.ready&&this.masterPan.pan)this.masterPan.pan.setTargetAtTime(state.master.p,this.now(),.015);
  if(!fromAuto)auto.record('pan',state.master.p);
  const el=document.querySelector('#mixMasterPan');if(el)el.value=state.master.p;
 }
 setLp(f,fromAuto){
  state.fx.lp=clamp(f,40,20000);
  if(this.ready)this.lp.frequency.setTargetAtTime(state.fx.lp,this.now(),.02);
  if(!fromAuto)auto.record('filtro',state.fx.lp);
  
 }
 applyFX(){
  const f=state.fx;if(!this.ready)return;
  this.updateDist(f.dist);
  this.lp.frequency.setTargetAtTime(f.lp,this.now(),.02);
  this.hp.frequency.setTargetAtTime(f.hp,this.now(),.02);
  this.dl.delayTime.setTargetAtTime(f.dT,this.now(),.05);
  this.dlFb.gain.setTargetAtTime(f.dFb,this.now(),.05);
  this.dlWet.gain.setTargetAtTime(f.dMix,this.now(),.05);
  this.ec.delayTime.setTargetAtTime(f.eT,this.now(),.05);
  this.ecFb.gain.setTargetAtTime(f.eFb,this.now(),.05);
  this.ecWet.gain.setTargetAtTime(f.eMix,this.now(),.05);
  this.rvWet.gain.setTargetAtTime(f.rv,this.now(),.05);
  this.reso.frequency.setTargetAtTime(f.resoF,this.now(),.03);
  this.reso.Q.setTargetAtTime(f.resoQ,this.now(),.03);
  this.resoWet.gain.setTargetAtTime(f.resoMix,this.now(),.03);
  this.comp.threshold.value=f.comp?f.thr:0;
  this.comp.ratio.value=f.comp?f.rat:1;
 }
 recStart(){
  if(!this.ready||!this.msDest){toast('Grabación no soportada aquí','err');return false;}
  if(this.recorder)return false;
  try{
   const mimes=['audio/webm;codecs=opus','audio/webm','audio/mp4','audio/ogg;codecs=opus'];
   const mt=window.MediaRecorder?mimes.find(m=>MediaRecorder.isTypeSupported(m))||'':'';
   const rec=this.recorder=new MediaRecorder(this.msDest.stream,mt?{mimeType:mt}:{});
   const chunks=[];
   rec.ondataavailable=e=>{if(e.data&&e.data.size)chunks.push(e.data);};
   rec.onstop=()=>{
    const raw=new Blob(chunks,{type:rec.mimeType||'audio/webm'});
    this.recorder=null;
    raw.arrayBuffer().then(ab=>this.ctx.decodeAudioData(ab)).then(buf=>{
     this.lastRecBuffer=buf;
     const wav=new Blob([bufferToWav(buf)],{type:'audio/wav'});
     const name='nexus-'+new Date().toISOString().replace(/[:.]/g,'-')+'.wav';
     download(name,wav);
     db.put('recordings',{id:uid(),name,time:Date.now(),blob:wav}).then(refreshRecs).catch(()=>{});
     toast('Grabación guardada (WAV)','ok');
    }).catch(()=>{
     const ext=raw.type.includes('mp4')?'m4a':raw.type.includes('ogg')?'ogg':'webm';
     const name='nexus-'+Date.now()+'.'+ext;
     download(name,raw);toast('Grabación guardada (formato nativo)','ok');
    });
   };
   rec.start();
   return true;
  }catch(e){this.recorder=null;toast('MediaRecorder no disponible','err');return false;}
  function bufferToWav(abuf){
   const nCh=Math.min(2,abuf.numberOfChannels),len=abuf.length,sr=abuf.sampleRate;
   const bytes=44+len*nCh*2,ab=new ArrayBuffer(bytes),dv=new DataView(ab);
   const ws=(o,s)=>{for(let i=0;i<s.length;i++)dv.setUint8(o+i,s.charCodeAt(i));};
   ws(0,'RIFF');dv.setUint32(4,bytes-8,true);ws(8,'WAVE');ws(12,'fmt ');
   dv.setUint32(16,16,true);dv.setUint16(20,1,true);dv.setUint16(22,nCh,true);
   dv.setUint32(24,sr,true);dv.setUint32(28,sr*nCh*2,true);dv.setUint16(32,nCh*2,true);dv.setUint16(34,16,true);
   ws(36,'data');dv.setUint32(40,len*nCh*2,true);
   const chs=[];for(let c=0;c<nCh;c++)chs.push(abuf.getChannelData(c));
   let off=44;
   for(let i=0;i<len;i++)for(let c=0;c<nCh;c++){const v=clamp(chs[c][i],-1,1);dv.setInt16(off,v<0?v*0x8000:v*0x7fff,true);off+=2;}
   return ab;
  }
 }
 recStop(){if(this.recorder&&this.recorder.state!=='inactive'){this.recorder.stop();return true;}return false;}
}
const engine=new Engine();

const transport={
 playing:false,timer:null,nextTime:0,pos:0,abs:0,queue:[],
 lastTime:0,lastAbs:0,
 stepDur(){return 60/state.bpm/4;},
 start(){
  if(this.playing||!engine.ready)return;
  engine.resume();
  auto.reset();
  this.playing=true;this.abs=0;
  this.pos=state.loopOn?clamp(state.loopStart,0,state.steps-1):0;
  this.nextTime=engine.ctx.currentTime+.08;
  this.lastTime=this.nextTime;this.lastAbs=0;
  this.timer=setInterval(()=>this.tick(),25);
  this.tick();
  $('btnPlay').classList.add('on');
 },
 stop(){
  if(this.timer)clearInterval(this.timer);
  this.timer=null;this.playing=false;this.queue=[];this.cur=null;
  engine.panic();
  clearPlayhead();
  $('btnPlay').classList.remove('on');
  $('lcd').textContent='STEP -- / --';
 },
 tick(){
  if(document.hidden) return;
  const c=engine.ctx;
  let scheduled=0;
  while(this.nextTime<c.currentTime+.15 && scheduled<4){
   this.schedule(this.pos,this.abs,this.nextTime);
   this.lastTime=this.nextTime;this.lastAbs=this.abs;
   const sd=this.stepDur();
   this.nextTime+=sd;this.abs++;this.pos++;
   if(state.loopOn&&this.pos>state.loopEnd)this.pos=state.loopStart;
   else if(!state.loopOn&&this.pos>=state.steps){this.stop();return;}
    scheduled++;
  }
  if(this.nextTime < c.currentTime - 0.5) this.nextTime = c.currentTime + this.stepDur();
 },
 schedule(pos,abs,t){
  let time=t;
  const sd=this.stepDur();
  if(pos%2===1)time+=state.swing/100*.6*sd;
  auto.apply(pos,t);
  const g=state.groove;
  TRACKS.forEach(tr=>{
   const v=state.pattern[tr.id][pos];
   if(v>0){
    const st=state.tracks[TRACKS.indexOf(tr)];
    if(engine.audible(st)){
     let tt=time,vel=v;
     if(g>0){const gg=g/100;tt+=(Math.random()*2-1)*gg*.02;vel=clamp(v+(Math.random()*2-1)*gg*.3,.05,1);}
     engine.playDrum(tr.id,tt,vel);
    }
   }
  });
  for(let r=0;r<36;r++){
   if(state.roll[r][pos]>0)engine.playNote(440*Math.pow(2,(36+r-69)/12),time,.85,sd*.95,null);
  }
  this.queue.push({pos,t:time});
  if(this.queue.length>96)this.queue.shift();
 },
 posFloat(){
  if(!this.playing||!engine.ready)return -1;
  if(!this.cur)return -1;const frac=clamp((engine.ctx.currentTime-this.cur.t)/this.stepDur(),0,.99);
  return this.cur.pos+frac;
 }
};

const AUTO_LANES=[
 {id:'vol',label:'VOLUMEN MASTER'},{id:'pan',label:'PAN MASTER'},
 {id:'filtro',label:'FILTRO LOW PASS'},{id:'tempo',label:'TEMPO'}];
const auto={
 applying:false,
 record(lane,val){
  const L=state.auto[lane];
  if(!L||!L.arm||!transport.playing||this.applying)return;
  const step=transport.posFloat();if(step<0)return;
  const evs=L.ev,q=Math.round(step*4)/4,ex=evs.find(e=>e.step===q);
  if(ex)ex.val=val;
  else evs.push({step:q,val});
  refreshAutoCounts();
 },
 apply(pos,t){
  this.applying=true;
  for(const l of AUTO_LANES){
   const L=state.auto[l.id],evs=L.ev;
   if(L.arm)continue;
   for(const ev of evs){if(Math.floor(ev.step)!==pos)continue;
    const v=ev.val;
    if(l.id==='vol')engine.setMasterVolume(v,true);
    else if(l.id==='pan')engine.setMasterPan(v,true);
    else if(l.id==='filtro'){state.fx.lp=clamp(v,40,20000);engine.lp.frequency.setTargetAtTime(state.fx.lp,t,.02);fxSyncSliders();}
    else if(l.id==='tempo')setBpm(Math.round(clamp(v,40,300)),true);
    
   }
  }
  this.applying=false;
 },
 reset(){for(const l of AUTO_LANES)state.auto[l.id].idx=0;},
 clear(lane){state.auto[lane].ev=[];state.auto[lane].idx=0;refreshAutoCounts();}
};

function setBpm(v,fromAuto){
 state.bpm=Math.round(clamp(v,40,300));
 $('bpmVal').textContent=state.bpm;
 $('bpmSlider').value=state.bpm;
 if(!fromAuto)auto.record('tempo',state.bpm);
 saveSoon();
}
function setSwing(v){state.swing=clamp(v,0,100);$('swingVal').textContent=Math.round(state.swing)+'%';$('swingSlider').value=state.swing;saveSoon();}
function setGroove(v){state.groove=clamp(v,0,100);$('grooveVal').textContent=Math.round(state.groove)+'%';$('grooveSlider').value=state.groove;saveSoon();}

let cells=[],rcells=[],cursorT=0,cursorS=0;
function buildSeq(){
 const oldW=$('seqWrap'),wrap=oldW.cloneNode(false);oldW.replaceWith(wrap);
 cells=[];rcells=[];
 const ruler=document.createElement('div');ruler.className='trow';
 const rh=document.createElement('div');rh.className='thead';
 rh.innerHTML='<span class="rlabel" style="width:auto;color:var(--gn)">LOOP ▸</span>';
 const rs=document.createElement('div');rs.className='tsteps';
 for(let s=0;s<64;s++){
  const b=document.createElement('button');b.className='rcell'+(s>=state.steps?' off':'');
  b.dataset.s=s;if(s%4===0)b.textContent=(s/4+1);
  b.setAttribute('aria-label','Paso '+(s+1)+' del loop; clic: inicio, Shift: fin');
  rs.appendChild(b);rcells.push(b);
 }
 ruler.appendChild(rh);ruler.appendChild(rs);wrap.appendChild(ruler);
 TRACKS.forEach((tr,i)=>{
  const row=document.createElement('div');row.className='trow';
  const head=document.createElement('div');head.className='thead';head.style.setProperty('--tc',tr.c);
  const rgb=hex2rgb(tr.c).join(',');
  head.innerHTML=`<span class="dot"></span><span class="tname" style="color:${tr.c}">${tr.n}</span>
   <button class="msbtn m${state.tracks[i].m?' on':''}" title="Mute">M</button>
   <button class="msbtn s${state.tracks[i].s?' on':''}" title="Solo">S</button>`;
  const vv=document.createElement('input');vv.type='range';vv.min=0;vv.max=1;vv.step=.01;vv.value=state.tracks[i].v;vv.title='Volumen';vv.setAttribute('aria-label','Volumen de '+tr.n);
  const pp=document.createElement('input');pp.type='range';pp.min=-1;pp.max=1;pp.step=.02;pp.value=state.tracks[i].p;pp.title='Pan';pp.setAttribute('aria-label','Pan de '+tr.n);
  head.appendChild(vv);head.appendChild(pp);
  vv.addEventListener('input',()=>{state.tracks[i].v=+vv.value;engine.applyMix();saveSoon();});
  pp.addEventListener('input',()=>{state.tracks[i].p=+pp.value;engine.applyMix();saveSoon();});
  head.querySelector('.m').addEventListener('click',e=>{state.tracks[i].m=!state.tracks[i].m;e.target.classList.toggle('on',state.tracks[i].m);engine.applyMix();saveSoon();});
  head.querySelector('.s').addEventListener('click',e=>{state.tracks[i].s=!state.tracks[i].s;e.target.classList.toggle('on',state.tracks[i].s);engine.applyMix();saveSoon();});
  const ts=document.createElement('div');ts.className='tsteps';
  const rowCells=[];
  for(let s=0;s<64;s++){
   const b=document.createElement('button');b.className='cell'+(s>=state.steps?' off':'');
   b.dataset.t=i;b.dataset.s=s;
   b.setAttribute('aria-label',tr.n+', paso '+(s+1));
   b.setAttribute('aria-pressed',String(state.pattern[tr.id][s]>0));
   const v=state.pattern[tr.id][s];
   if(v>0)paintCell(b,tr.c,v);
   ts.appendChild(b);rowCells.push(b);
  }
  cells.push(rowCells);
  row.appendChild(head);row.appendChild(ts);wrap.appendChild(row);
 });
 wrap.addEventListener('click',e=>{
  const c=e.target;
  if(c.classList.contains('cell')){
   const t=+c.dataset.t,s=+c.dataset.s,tr=TRACKS[t];
   const cur=state.pattern[tr.id][s],nv=e.altKey?(cur===1?.85:1):(cur>0?0:.85);
   state.pattern[tr.id][s]=nv;
   if(nv>0)paintCell(c,tr.c,nv);else clearCell(c);
   saveSoon();
  }else if(c.classList.contains('rcell')){
   const s=+c.dataset.s;
   if(e.shiftKey||$('loopEndBtn').classList.contains('on')){state.loopEnd=s;$('loopEndBtn').classList.remove('on');}
   else{state.loopStart=s;}
   if(state.loopEnd<state.loopStart){const a=state.loopStart;state.loopStart=state.loopEnd;state.loopEnd=a;}
   state.loopOn=true;$('loopBtn').classList.add('on');
   updateLoopUI();saveSoon();
  }
 });
 wrap.addEventListener('contextmenu',e=>{
  const c=e.target;
  if(c.classList&&c.classList.contains('cell')){
   e.preventDefault();
   const t=+c.dataset.t,s=+c.dataset.s,tr=TRACKS[t];
   const nv=state.pattern[tr.id][s]===1?0:1;
   state.pattern[tr.id][s]=nv;
   if(nv>0)paintCell(c,tr.c,1);else clearCell(c);
   saveSoon();
  }
 });
 updateLoopUI();updateCursor();
 const view=document.getElementById('view-seq');
 if(view){const old=view.querySelector('#clearPatternBtn');if(old)old.remove();
  const btn=document.createElement('button');btn.id='clearPatternBtn';btn.textContent='Limpiar patrón';btn.style.margin='8px 0';
  btn.addEventListener('click',clearPattern);view.appendChild(btn);}
}
function syncTrackHeads(){
 document.querySelectorAll('#seqWrap .trow .thead').forEach((head,row)=>{
  const t=state.tracks[row-1];if(!t)return;
  head.querySelector('.m').classList.toggle('on',t.m);
  head.querySelector('.s').classList.toggle('on',t.s);
  const [vol,pan]=head.querySelectorAll('input');
  vol.value=t.v;pan.value=t.p;
 });
}
function clearPattern(){
 if(!confirm('¿Vaciar el patrón y el piano roll?'))return;
 TRACKS.forEach(t=>state.pattern[t.id].fill(0));
 for(let r=0;r<36;r++)state.roll[r].fill(0);
 refreshCells();refreshRoll();
 saveSoon();
 toast('Patrón vaciado','ok');
}
function paintCell(el,color,v){
 const a=v>=1?1:.35+v*.55;
 el.style.background=`rgba(${hex2rgb(color).join(',')},${a})`;
 el.style.boxShadow=v>=1?`0 0 8px rgba(${hex2rgb(color).join(',')},.9)`:'none';
 el.classList.add('on');
 el.setAttribute('aria-pressed','true');
}
function clearCell(el){el.style.background='';el.style.boxShadow='';el.classList.remove('on');el.setAttribute('aria-pressed','false');}
function refreshCells(){
 TRACKS.forEach((tr,i)=>{for(let s=0;s<64;s++){
  const v=state.pattern[tr.id][s];
  if(v>0)paintCell(cells[i][s],tr.c,v);else clearCell(cells[i][s]);
 }});
}
function updateLoopUI(){
 for(let s=0;s<64;s++){
  rcells[s].classList.toggle('lstart',s===state.loopStart);
  rcells[s].classList.toggle('lend',s===state.loopEnd);
  rcells[s].classList.toggle('lreg',s>=state.loopStart&&s<=state.loopEnd);
 }
}
function setStepCount(n){
 state.steps=n;$('stepsSel').value=String(n);
 for(let s=0;s<64;s++){
  const off=s>=n;
  rcells[s].classList.toggle('off',off);
  cells.forEach(r=>r[s].classList.toggle('off',off));
  rollCells.forEach(r=>r[s]&&r[s].classList.toggle('off',off));
 }
 state.loopEnd=n-1;
 state.loopStart=0;
 updateLoopUI();cursorS=clamp(cursorS,0,n-1);updateCursor();
 saveSoon();
}
function setPlayhead(pos){
 clearPlayhead();
 TRACKS.forEach((tr,i)=>{const c=cells[i]&&cells[i][pos];if(c)c.classList.add('ph');});
 rollRowEls.forEach((row,r)=>{const c=row[pos];if(c)c.classList.add('ph');});
 PH.pos=pos;
}
const PH={pos:-1};
function clearPlayhead(){
 if(PH.pos<0)return;
 TRACKS.forEach((tr,i)=>{const c=cells[i]&&cells[i][PH.pos];if(c)c.classList.remove('ph');});
 rollRowEls.forEach(row=>{const c=row[PH.pos];if(c)c.classList.remove('ph');});
 PH.pos=-1;
}
function updateCursor(){
 TRACKS.forEach((tr,i)=>cells[i].forEach((c,s)=>c.classList.toggle('cursor',i===cursorT&&s===cursorS)));
}

let padMode=null;
function setPadMode(modo){
 padMode=modo;
 $('padAssign').classList.toggle('on',modo==='assign');
 $('padErase').classList.toggle('on',modo==='erase');
 document.querySelectorAll('.lpad').forEach(p=>p.classList.toggle('assign',modo!==null));
}
function padSourceList(){
 const sel=$('padSource');const cur=sel.value;sel.innerHTML='';
 LIB.forEach(l=>{const o=document.createElement('option');o.value='lib:'+l.id;o.textContent='LIB · '+l.label;sel.appendChild(o);});
 engine.samples.forEach((s,id)=>{const o=document.createElement('option');o.value='smp:'+id;o.textContent='MUESTRA · '+s.name;sel.appendChild(o);});
 if([...sel.options].some(o=>o.value===cur))sel.value=cur;
}
function buildPads(){
 const oldL=$('launchpad'),lp=oldL.cloneNode(false);oldL.replaceWith(lp);
 for(let i=0;i<64;i++){
  const b=document.createElement('button');b.className='lpad';b.dataset.i=i;
  lp.appendChild(b);
 }
 lp.addEventListener('click',e=>{
  const b=e.target.closest('.lpad');if(!b)return;
  const i=+b.dataset.i;
  if(padMode==='erase'){state.pads[i]=null;updatePads();saveSoon();}
  else if(padMode==='assign'){
   const v=$('padSource').value;if(!v)return;
   const[type,id]=v.split(':');
   let label='';
   if(type==='lib'){label=LIB.find(l=>l.id===id).label;}
   else{const s=engine.samples.get(id);label=s?s.name.slice(0,10):'MUESTRA';}
   state.pads[i]={type,id,label};
   updatePads();saveSoon();toast('Pad '+i+' → '+label,'ok');
  }else triggerPad(i);
 });
 lp.addEventListener('contextmenu',e=>{
  const b=e.target.closest('.lpad');if(!b)return;
  e.preventDefault();state.pads[+b.dataset.i]=null;updatePads();saveSoon();
 });
 updatePads();padSourceList();
 const ctl=document.getElementById('padCtl');
 if(ctl){const old=ctl.querySelector('#clearPadsBtn');if(old)old.remove();
  const btn=document.createElement('button');btn.id='clearPadsBtn';btn.textContent='Vaciar pads';
  btn.addEventListener('click',clearPads);ctl.appendChild(btn);}
}
function clearPads(){
 if(!confirm('¿Vaciar todos los pads?'))return;
 state.pads=new Array(64).fill(null);
 updatePads();
 saveSoon();
 toast('Pads vaciados','ok');
}
function updatePads(){
 document.querySelectorAll('.lpad').forEach(b=>{
  const i=+b.dataset.i,p=state.pads[i];
  b.setAttribute('aria-label',p?('Pad '+i+': '+p.label):('Pad vacío '+i));
  b.style.setProperty('--pc','#00e5ff');
  if(!p){b.textContent='';b.style.borderColor='';b.style.color='';b.style.background='#070c13';return;}
  b.textContent=p.label;
  if(p.type==='lib'){
   const l=LIB.find(x=>x.id===p.id);
   const col=l.type==='drum'?(TRACKS.find(t=>t.id===p.id)||{c:'#00e5ff'}).c:'#00e5ff';
   b.style.borderColor=col;b.style.color=col;b.style.background='rgba(0,229,255,.05)';
   b.style.setProperty('--pc',col);
  }else{
   b.style.borderColor='#ff2d78';b.style.color='#ff2d78';b.style.background='rgba(255,45,120,.06)';
   b.style.setProperty('--pc','#ff2d78');
  }
 });
}
function flashPad(i){
 const b=document.querySelector('.lpad[data-i="'+i+'"]');if(!b)return;
 b.classList.add('hit');setTimeout(()=>b.classList.remove('hit'),160);
}
function triggerPad(i){
 const p=state.pads[i];flashPad(i);
 if(!p)return;
 if(p.type==='lib'){
  const l=LIB.find(x=>x.id===p.id);
  if(l.type==='drum')engine.playDrum(l.id,engine.now(),.95);
  else engine.playNote(440*Math.pow(2,(l.midi-69)/12),engine.now(),.9,.5,SYNTH_PRESETS[l.preset]);
 }else engine.playSample(p.id,engine.now(),.95);
}

function refreshSampler(){
 const list=$('smpList');list.innerHTML='';
 $('smpStat').textContent=engine.samples.size+' muestra(s)';
 engine.samples.forEach((s,id)=>{
  const row=document.createElement('div');row.className='smprow';
  const name=document.createElement('input');name.type='text';name.value=s.name;
  name.setAttribute('aria-label','Nombre de la muestra');
  name.addEventListener('change',()=>{s.name=name.value.trim()||s.name;db.put('samples',{id,data:s.raw?ab2b64(s.raw):null,name:s.name}).catch(()=>{});padSourceList();updatePads();});
  const dur=document.createElement('span');dur.className='hint';dur.textContent=s.dur.toFixed(2)+' s';
  const play=document.createElement('button');play.textContent='▶';play.title='Reproducir';
  play.addEventListener('click',()=>engine.playSample(id,engine.now(),.9));
  const asg=document.createElement('button');asg.textContent='A PAD';
  asg.addEventListener('click',()=>{padSourceList();$('padSource').value='smp:'+id;setPadMode('assign');showView('pad');toast('Pulsa un pad para asignar','ok');});
  const del=document.createElement('button');del.textContent='ELIMINAR';del.style.borderColor='var(--rd)';del.style.color='var(--rd)';
  del.addEventListener('click',async()=>{
   if(!confirm('¿Eliminar la muestra «'+s.name+'»? También se quitará de los pads.'))return;
   engine.samples.delete(id);
   state.pads=state.pads.map(p=>p&&p.type==='smp'&&p.id===id?null:p);
   saveSoon();
   try{await db.del('samples',id);}catch(e){}
   updatePads();padSourceList();refreshSampler();
  });
  row.append(name,dur,play,asg,del);list.appendChild(row);
 });
}
async function addSampleFile(file){
 try{
  const ab=await file.arrayBuffer();
  const copy=ab.slice(0);
  const buf=await engine.ctx.decodeAudioData(ab);
  const id=uid();
  engine.samples.set(id,{name:file.name.replace(/\.[^.]+$/,''),buffer:buf,dur:buf.duration,raw:copy});
  db.put('samples',{id,name:file.name.replace(/\.[^.]+$/,''),data:ab2b64(copy)}).catch(()=>{});
  refreshSampler();padSourceList();updatePads();
 }catch(e){toast('Formato no soportado: '+file.name,'err');}
}
async function loadSamplesFromIDB(){
 try{
  const recs=await db.all('samples');
  let cargadas=0;
  for(const r of recs){
   if(!r.data)continue;
   try{
    const buf=await engine.ctx.decodeAudioData(b642ab(r.data).slice(0));
    engine.samples.set(r.id,{name:r.name||'muestra',buffer:buf,dur:buf.duration,raw:b642ab(r.data)});
    cargadas++;
   }catch(e){}
  }
  if(cargadas){refreshSampler();padSourceList();updatePads();toast(cargadas+' muestra(s) cargadas','ok');}
 }catch(e){}
}

let sliderUid=0;
function slider(label,min,max,step,val,fmt,oninput){
 const w=document.createElement('div');w.style.cssText='display:flex;flex-direction:column;gap:4px;min-width:150px';
 const l=document.createElement('label');const b=document.createElement('b');b.style.color='var(--yl)';
 l.append(document.createTextNode(label+' '),b);b.textContent=fmt(val);
 const r=document.createElement('input');r.type='range';r.min=min;r.max=max;r.step=step;r.value=val;
 const id='dj-slider-'+(++sliderUid);r.id=id;l.htmlFor=id;
 r.addEventListener('input',()=>{const v=+r.value;b.textContent=fmt(v);oninput(v);saveSoon();});
 w.append(l,r);w._sync=v=>{r.value=v;b.textContent=fmt(v);};
 return w;
}
function buildSynth(){
 const wb=$('waveBtns');wb.innerHTML='';wb.style.display='inline-flex';wb.style.gap='4px';
 ['sine','square','sawtooth','triangle','noise'].forEach(wv=>{
  const b=document.createElement('button');b.className='wavebtn'+(state.synth.wave===wv?' on':'');
  b.textContent=wv.toUpperCase();
  b.addEventListener('click',()=>{state.synth.wave=wv;wb.querySelectorAll('.wavebtn').forEach(x=>x.classList.remove('on'));b.classList.add('on');saveSoon();});
  wb.appendChild(b);
 });
 const pb=$('presetBtns');pb.innerHTML='';pb.style.display='inline-flex';pb.style.gap='4px';
 Object.keys(SYNTH_PRESETS).forEach(k=>{
  const b=document.createElement('button');b.textContent=k;
  b.addEventListener('click',()=>{
   const p=SYNTH_PRESETS[k];Object.assign(state.synth,p);
   synSliders.forEach(s=>s._sync&&s._sync(state.synth[s._key]));
   wb.querySelectorAll('.wavebtn').forEach((x,i)=>x.classList.toggle('on',['sine','square','sawtooth','triangle','noise'][i]===state.synth.wave));
   toast('Preset '+k,'ok');saveSoon();
  });
  pb.appendChild(b);
 });
 const S=$('synSliders');S.innerHTML='';
 const mk=(key,label,min,max,step,fmt)=>{const el=slider(label,min,max,step,state.synth[key],fmt,v=>{state.synth[key]=v;});el._key=key;synSliders.push(el);S.appendChild(el);};
 synSliders=[];
 mk('a','Attack',0.002,2,.002,v=>v.toFixed(2)+' s');
 mk('d','Decay',0.01,3,.01,v=>v.toFixed(2)+' s');
 mk('s','Sustain',0,1,.01,v=>Math.round(v*100)+'%');
 mk('r','Release',0.02,4,.01,v=>v.toFixed(2)+' s');
 const cut=slider('Filtro (corte)',0,100,1,Math.round(100*Math.log2(state.synth.cut/40)/9),v=>fmtHz(40*Math.pow(2,v/100*9)),v=>{state.synth.cut=clamp(40*Math.pow(2,v/100*9),40,20000);});
 cut._key='cut';cut._sync=v=>{const p=Math.round(100*Math.log2(v/40)/9);r_fix(cut,p);};
 synSliders.push(cut);S.appendChild(cut);
 const res=slider('Resonancia',0.1,20,.1,state.synth.q,v=>v.toFixed(1),v=>{state.synth.q=v;});
 res._key='q';synSliders.push(res);S.appendChild(res);
 const vol=slider('Volumen',0,1,.01,state.synth.vol,v=>Math.round(v*100)+'%',v=>{state.synth.vol=v;engine.applyMix();});
 vol._key='vol';synSliders.push(vol);S.appendChild(vol);
 const panel=document.querySelector('#view-syn .panel');
 if(panel){const old=panel.querySelector('#resetSynthBtn');if(old)old.remove();
  const btn=document.createElement('button');btn.id='resetSynthBtn';btn.textContent='Reset synth';btn.style.marginTop='8px';
  btn.addEventListener('click',resetSynth);panel.appendChild(btn);}
}
function resetSynth(){Object.assign(state.synth,defaultState().synth);buildSynth();engine.applyMix();saveSoon();toast('Sintetizador restablecido','ok');}
function r_fix(w,pos){const r=w.querySelector('input'),b=w.querySelector('b');r.value=pos;b.textContent=fmtHz(40*Math.pow(2,pos/100*9));}
function fmtHz(f){return f<1000?Math.round(f)+' Hz':(f/1000).toFixed(1)+' kHz';}
let synSliders=[];

let rollCells=[],rollRowEls=[],painting=false,paintVal=1;
function buildRoll(){
 const oldR=$('roll'),roll=oldR.cloneNode(false);oldR.replaceWith(roll);rollCells=[];rollRowEls=[];
 roll.addEventListener('mousedown',e=>{
  const c=e.target.closest('.rollc');if(!c)return;
  const r=+c.dataset.r,s=+c.dataset.s;
  painting=true;paintVal=state.roll[r][s]>0?0:1;
  setRoll(r,s,paintVal);
 });
 roll.addEventListener('click',e=>{
  const c=e.target.closest('.rollc');if(!c||e.detail)return;
  const r=+c.dataset.r,s=+c.dataset.s;
  setRoll(r,s,state.roll[r][s]>0?0:1);
 });
 roll.addEventListener('keydown',e=>{
  const c=e.target.closest('.rollc');
  const paso={ArrowUp:[1,0],ArrowDown:[-1,0],ArrowLeft:[0,-1],ArrowRight:[0,1]}[e.key];
  if(!c||!paso)return;
  e.preventDefault();e.stopPropagation();
  const r=clamp(+c.dataset.r+paso[0],0,35),s=clamp(+c.dataset.s+paso[1],0,state.steps-1);
  c.tabIndex=-1;
  const destino=rollCells[35-r][s];destino.tabIndex=0;destino.focus();
 });
 roll.addEventListener('mouseover',e=>{
  if(!painting)return;
  const c=e.target.closest('.rollc');if(!c)return;
  setRoll(+c.dataset.r,+c.dataset.s,paintVal);
 });
 for(let r=35;r>=0;r--){
  const row=document.createElement('div');row.className='rrow';
  const lab=document.createElement('span');lab.className='rlabel'+(r%12===0?' c':'');
  const note=NOTE_NAMES[r%12]+(2+Math.floor(r/12));lab.textContent=note;
  row.appendChild(lab);
  const rowCellsArr=[];
  for(let s=0;s<64;s++){
   const b=document.createElement('button');b.className='rollc'+(r%12===0?' C':'')+(s>=state.steps?' off':'');
   b.dataset.r=r;b.dataset.s=s;b.tabIndex=r===12&&s===0?0:-1;
   b.setAttribute('aria-label',note+', paso '+(s+1));
   b.setAttribute('aria-pressed',String(state.roll[r][s]>0));
   if(state.roll[r][s]>0)b.classList.add('on');
   row.appendChild(b);rowCellsArr.push(b);
  }
  rollCells.push(rowCellsArr);rollRowEls.push(rowCellsArr);
  roll.appendChild(row);
 }
}
function setRoll(r,s,v){
 state.roll[r][s]=v;
 rollCells[35-r][s].classList.toggle('on',v>0);
 rollCells[35-r][s].setAttribute('aria-pressed',String(v>0));
 saveSoon();
}
function refreshRoll(){
 for(let r=0;r<36;r++)for(let s=0;s<64;s++)rollCells[35-r][s].classList.toggle('on',state.roll[r][s]>0);
}

function buildKbd(){
 const k=$('kbd');k.innerHTML='';
 const base=state.kb,whiteSet=[0,2,4,5,7,9,11];
 const whites=[],blacks=[];
 for(let i=0;i<=24;i++){
  const sem=i%12,midi=base+i;
  if(whiteSet.includes(sem))whites.push({midi,i});
  else blacks.push({midi,i});
 }
 const wW=100/whites.length;
 whites.forEach((w,wi)=>{
  const el=document.createElement('div');el.className='wk';el.dataset.m=w.midi;
  el.style.left=(wi*wW)+'%';el.style.width=wW+'%';
  const keyOff=w.midi-base;
  const kk=Object.keys(KEYMAP).find(x=>KEYMAP[x]===keyOff);
  el.textContent=kk?kk.toUpperCase():'';
  k.appendChild(el);
 });
 blacks.forEach(b=>{
  const nextWhite=whites.findIndex(w=>w.i>b.i);
  if(nextWhite<0)return;
  const el=document.createElement('div');el.className='bk';el.dataset.m=b.midi;
  const bw=wW*.6;
  el.style.left=(nextWhite*wW-bw/2)+'%';el.style.width=bw+'%';
  const keyOff=b.midi-base;
  const kk=Object.keys(KEYMAP).find(x=>KEYMAP[x]===keyOff);
  el.textContent=kk?kk.toUpperCase():'';
  k.appendChild(el);
 });
 $('kbInfo').textContent='Base: '+NOTE_NAMES[base%12]+(Math.floor(base/12)-1);
}
function kbPress(el){
 if(!el||el.classList.contains('dn'))return;
 el.classList.add('dn');engine.noteOn(+el.dataset.m,.9);
}
function kbRelease(el){if(!el)return;el.classList.remove('dn');engine.noteOff(+el.dataset.m);}
function wireKbd(){
 const k=$('kbd');
 k.addEventListener('pointerdown',e=>{const el=e.target.closest('.wk,.bk');if(el){engine.resume();kbPress(el);}});
 k.addEventListener('pointerover',e=>{if(e.buttons===1){const el=e.target.closest('.wk,.bk');kbPress(el);}});
 ['pointerup','pointercancel','pointerout'].forEach(ev=>k.addEventListener(ev,e=>{const el=e.target.closest('.wk,.bk');kbRelease(el);}));
  }

const midi={access:null};
async function initMIDI(){
 const out=$('midiList');
 
 if(!('requestMIDIAccess'in navigator)){
  out.innerHTML='<span class="hint">Web MIDI no está disponible en este navegador. Prueba Chrome, Edge u Opera sobre sistema operativo de escritorio.</span>';
  return;
 }
 try{
  midi.access=await navigator.requestMIDIAccess();
  renderMIDI();
  midi.access.onstatechange=renderMIDI;
 }catch(e){
  out.innerHTML='<span class="hint">Acceso MIDI denegado o no disponible. Puedes reintentar o usar el teclado en pantalla.</span>';
 }
}
function renderMIDI(){
 const out=$('midiList');out.innerHTML='';
 let n=0;
 midi.access.inputs.forEach(inp=>{
  n++;
  const d=document.createElement('div');d.className='capline ok';
  d.textContent='ENTRADA · '+inp.name+(inp.manufacturer?' ('+inp.manufacturer+')':'');
  out.appendChild(d);
  inp.onmidimessage=onMIDI;
 });
 midi.access.outputs.forEach(o=>{
  n++;
  const d=document.createElement('div');d.className='capline';
  d.textContent='SALIDA · '+o.name;
  out.appendChild(d);
 });
 if(!n)out.innerHTML='<span class="hint">Sin dispositivos MIDI conectados. Conecta uno y pulsa buscar de nuevo.</span>';
}
function onMIDI(e){
 const[st,d1,d2]=e.data,cmd=st&0xf0;
 if(cmd===0x90&&d2>0){
  if(d1>=36&&d1<=47){const tr=TRACKS[d1-36];engine.playDrum(tr.id,engine.now(),d2/127);}
  else engine.noteOn(d1,d2/127);
 }else if(cmd===0x80||(cmd===0x90&&d2===0)){
  if(!(d1>=36&&d1<=47))engine.noteOff(d1);
 }
}

let mixMeters=[];
function buildMixer(){
 const m=$('mixer');m.innerHTML='';mixMeters=[];
 const strip=(name,getId,idx,isMaster)=>{
  const s=document.createElement('div');s.className='strip'+(isMaster?' master':'');
  const nm=document.createElement('div');nm.className='sname';nm.textContent=name;
  const faders=document.createElement('div');faders.className='faders';
  const vu=document.createElement('div');vu.className='vu';const fill=document.createElement('i');vu.appendChild(fill);
  const cols=document.createElement('div');cols.style.cssText='display:flex;flex-direction:column;gap:6px';
  const vol=document.createElement('input');vol.type='range';vol.min=0;vol.max=isMaster?1.2:1;vol.step=.01;
  if(isMaster)vol.id='mixMasterVol';vol.setAttribute('aria-label','Volumen de '+name);
  const pan=document.createElement('input');pan.type='range';pan.min=-1;pan.max=1;pan.step=.02;
  if(isMaster)pan.id='mixMasterPan';pan.setAttribute('aria-label','Pan de '+name);
  vol.value=state.master.v;pan.value=state.master.p;
  cols.append(vol,pan);
  faders.append(vu,cols);
  s.append(nm,faders);
  if(!isMaster&&idx!==undefined){
   const bs=document.createElement('div');bs.style.cssText='display:flex;gap:4px';
   const bm=document.createElement('button');bm.className='msbtn m'+(idx!==null&&state.tracks[idx]?((state.tracks[idx]||state.mix[getId]).m?' on':''):'');
   const bso=document.createElement('button');bso.className='msbtn s';
   const st=idx!==null?state.tracks[idx]:state.mix[getId];
   bm.classList.toggle('on',st.m);bso.classList.toggle('on',st.s);
   bm.textContent='M';bso.textContent='S';
   bm.setAttribute('aria-label','Silenciar canal');bso.setAttribute('aria-label','Solo canal');
   bm.addEventListener('click',()=>{st.m=!st.m;bm.classList.toggle('on',st.m);engine.applyMix();saveSoon();});
   bso.addEventListener('click',()=>{st.s=!st.s;bso.classList.toggle('on',st.s);engine.applyMix();saveSoon();});
   bs.append(bm,bso);s.appendChild(bs);
  }
  if(isMaster){
   vol.addEventListener('input',()=>{engine.setMasterVolume(+vol.value,false);saveSoon();});
   pan.addEventListener('input',()=>{engine.setMasterPan(+pan.value,false);saveSoon();});
  }else{
   const st=idx!==null?state.tracks[idx]:state.mix[getId];
   vol.value=st.v;pan.value=st.p;
   vol.addEventListener('input',()=>{st.v=+vol.value;engine.applyMix();saveSoon();});
   pan.addEventListener('input',()=>{st.p=+pan.value;engine.applyMix();saveSoon();});
  }
  const an=isMaster?null:(engine.ready&&engine.ch[getId]?engine.ch[getId].an:null);
  mixMeters.push({fill,an,isMaster,buf:an?new Float32Array(an.fftSize):null});
  m.appendChild(s);
 };
 TRACKS.forEach((t,i)=>strip(t.n,t.id,i,false));
 strip('SYNTH','synth',null,false);
 strip('SAMPLER','smp',null,false);
 strip('MASTER',null,null,true);
 engine.applyMix();
 const sec=document.getElementById('view-mix');
 if(sec){const old=sec.querySelector('#resetMixerBtn');if(old)old.remove();
  const btn=document.createElement('button');btn.id='resetMixerBtn';btn.textContent='Reset mixer';btn.style.margin='8px 0';
  btn.addEventListener('click',resetMixer);sec.appendChild(btn);}
}
function resetMixer(){
 const d=defaultState();
 state.tracks=d.tracks.map(t=>({...t}));
 state.mix={synth:{...d.mix.synth},smp:{...d.mix.smp}};
 state.master={...d.master};
 buildMixer();
 engine.applyMix();
 engine.setMasterVolume(state.master.v,true);
 engine.setMasterPan(state.master.p,true);
 saveSoon();
 toast('Mixer restablecido','ok');
}

let fxSliderRefs={};
let fxRowUid=0;
function lpPos(f){return clamp(Math.round(100*Math.log2(clamp(f,40,20000)/40)/9),0,100);}
function buildFX(){
 const r=$('fxRack');r.innerHTML='';fxSliderRefs={};
 const row=(label,min,max,step,val,fmt,onf)=>{
  const d=document.createElement('div');d.className='fxrow';
  const l=document.createElement('label');l.textContent=label;
  const i=document.createElement('input');i.type='range';i.min=min;i.max=max;i.step=step;i.value=val;
  const id='dj-fx-'+(++fxRowUid);i.id=id;l.htmlFor=id;
  const v=document.createElement('span');v.className='val';v.textContent=fmt(val);
  i.addEventListener('input',()=>{const x=+i.value;v.textContent=fmt(x);onf(x);saveSoon();});
  d.append(l,i,v);r.appendChild(d);
  return{input:i,val:v,fmt};
 };
 const pct=v=>Math.round(v*100)+'%';
 row('Distorsión',0,100,1,state.fx.dist*100,v=>Math.round(v)+'%',v=>{state.fx.dist=v/100;engine.updateDist(state.fx.dist);});
 const lp=row('Low Pass',0,100,1,lpPos(state.fx.lp),v=>fmtHz(40*Math.pow(2,v/100*9)),v=>engine.setLp(40*Math.pow(2,v/100*9),false));
 fxSliderRefs.lp=lp;
 row('High Pass',0,100,1,Math.round(100*Math.log2(clamp(state.fx.hp,20,2560)/20)/7),v=>fmtHz(20*Math.pow(2,v/100*7)),v=>{state.fx.hp=clamp(20*Math.pow(2,v/100*7),20,2560);engine.applyFX();});
 row('Delay · tiempo',0.05,0.8,.01,state.fx.dT,v=>v.toFixed(2)+' s',v=>{state.fx.dT=v;engine.applyFX();});
 row('Delay · feedback',0,0.85,.01,state.fx.dFb,pct,v=>{state.fx.dFb=v;engine.applyFX();});
 row('Delay · mix',0,1,.01,state.fx.dMix,pct,v=>{state.fx.dMix=v;engine.applyFX();});
 row('Echo · tiempo',0.2,1.5,.01,state.fx.eT,v=>v.toFixed(2)+' s',v=>{state.fx.eT=v;engine.applyFX();});
 row('Echo · feedback',0,0.85,.01,state.fx.eFb,pct,v=>{state.fx.eFb=v;engine.applyFX();});
 row('Echo · mix',0,1,.01,state.fx.eMix,pct,v=>{state.fx.eMix=v;engine.applyFX();});
 row('Reverb · mix',0,1,.01,state.fx.rv,pct,v=>{state.fx.rv=v;engine.applyFX();});
 row('Reso · frecuencia',0,100,1,Math.round(100*Math.log2(clamp(state.fx.resoF,100,8000)/100)/6.32),v=>fmtHz(100*Math.pow(2,v/100*6.32)),v=>{state.fx.resoF=clamp(100*Math.pow(2,v/100*6.32),100,8000);engine.applyFX();});
 row('Reso · Q',0.5,20,.1,state.fx.resoQ,v=>v.toFixed(1),v=>{state.fx.resoQ=v;engine.applyFX();});
 row('Reso · mix',0,1,.01,state.fx.resoMix,pct,v=>{state.fx.resoMix=v;engine.applyFX();});
 row('Compresor · umbral',-60,0,1,state.fx.thr,v=>v+' dB',v=>{state.fx.thr=v;engine.applyFX();});
 row('Compresor · ratio',1,20,.5,state.fx.rat,v=>v.toFixed(1)+':1',v=>{state.fx.rat=v;engine.applyFX();});
 const cb=document.createElement('button');cb.id='compBtn';cb.className='tg';cb.textContent='Compresor '+(state.fx.comp?'ON':'OFF');
 cb.classList.toggle('on',state.fx.comp);
 cb.addEventListener('click',()=>{state.fx.comp=!state.fx.comp;cb.classList.toggle('on',state.fx.comp);cb.textContent='Compresor '+(state.fx.comp?'ON':'OFF');engine.applyFX();saveSoon();});
 r.appendChild(cb);
 const panel=document.querySelector('#view-fx .panel');
 if(panel){const old=panel.querySelector('#resetFxBtn');if(old)old.remove();
  const btn=document.createElement('button');btn.id='resetFxBtn';btn.textContent='Reset FX';btn.style.marginTop='8px';
  btn.addEventListener('click',resetFX);panel.appendChild(btn);}
}
function resetFX(){state.fx=Object.assign({},defaultState().fx);buildFX();engine.applyFX();saveSoon();toast('Efectos restablecidos','ok');}
function fxSyncSliders(){
 const ref=fxSliderRefs.lp;
 if(ref){ref.input.value=lpPos(state.fx.lp);ref.val.textContent=fmtHz(state.fx.lp);}
}

function buildAuto(){
 const box=$('autoBox');box.innerHTML='';
 AUTO_LANES.forEach(l=>{
  const d=document.createElement('div');d.className='arow';
  const nm=document.createElement('span');nm.style.minWidth='150px';nm.textContent=l.label;
  const arm=document.createElement('button');arm.className='tg';arm.textContent='ARM';arm.classList.toggle('on',state.auto[l.id].arm);
  arm.addEventListener('click',()=>{state.auto[l.id].arm=!state.auto[l.id].arm;arm.classList.toggle('on',state.auto[l.id].arm);saveSoon();});
  const cnt=document.createElement('span');cnt.className='cnt';cnt.dataset.lane=l.id;
  cnt.textContent=state.auto[l.id].ev.length+' eventos';
  const clr=document.createElement('button');clr.textContent='Borrar';
  clr.addEventListener('click',()=>{if(!state.auto[l.id].ev.length||!confirm('¿Borrar la automatización de «'+l.label+'»?'))return;auto.clear(l.id);saveSoon();});
  d.append(nm,arm,clr,cnt);box.appendChild(d);
 });
 const panel=document.querySelector('#view-aut .panel');
 if(panel){const old=panel.querySelector('#clearAutoBtn');if(old)old.remove();
  const btn=document.createElement('button');btn.id='clearAutoBtn';btn.textContent='Borrar automatización';btn.style.marginTop='8px';
  btn.addEventListener('click',clearAllAuto);panel.appendChild(btn);}
}
function clearAllAuto(){if(!AUTO_LANES.some(l=>state.auto[l.id].ev.length)||!confirm('¿Borrar toda la automatización?'))return;AUTO_LANES.forEach(l=>auto.clear(l.id));buildAuto();saveSoon();toast('Automatización borrada','ok');}
function refreshAutoCounts(){
 document.querySelectorAll('.cnt').forEach(c=>{c.textContent=state.auto[c.dataset.lane].ev.length+' eventos';});
}

const specPeaks=new Float32Array(1024);
let freqBuf=null,timeBuf=null;
function fitCanvas(cv){
 const dpr=window.devicePixelRatio||1,w=cv.clientWidth,h=cv.clientHeight;
 if(cv.width!==Math.round(w*dpr)||cv.height!==Math.round(h*dpr)){cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr);}
 const g=cv.getContext('2d');g.setTransform(dpr,0,0,dpr,0,0);
 return{g,w,h};
}
function drawViz(){
 if(!engine.ready)return;
 const an=engine.analyser;
 {
  const{g,w,h}=fitCanvas($('cvSpec'));
  g.fillStyle='#02050a';g.fillRect(0,0,w,h);
  const n=64;
  if(!freqBuf||freqBuf.length!==an.frequencyBinCount)freqBuf=new Uint8Array(an.frequencyBinCount);
  an.getByteFrequencyData(freqBuf);
  const buf=freqBuf;
  const bw=w/n;
  for(let i=0;i<n;i++){
   const v=buf[Math.floor(Math.pow(i/n,1.6)*buf.length)]/255;
   const bh=v*h;
   g.fillStyle=i%8<4?'#00e5ff':'#ff2d78';
   g.fillRect(i*bw+1,h-bh,bw-2,bh);
   specPeaks[i]=Math.max(specPeaks[i]*.94,v);
   g.fillStyle='#3aff8e';
   g.fillRect(i*bw+1,h-specPeaks[i]*h-2,bw-2,2);
  }
 }
 {
  const{g,w,h}=fitCanvas($('cvFft'));
  g.fillStyle='#02050a';g.fillRect(0,0,w,h);
  if(!freqBuf||freqBuf.length!==an.frequencyBinCount)freqBuf=new Uint8Array(an.frequencyBinCount);
  an.getByteFrequencyData(freqBuf);
  const buf=freqBuf;
  g.strokeStyle='#ff2d78';g.lineWidth=1.5;g.beginPath();
  for(let i=0;i<buf.length;i+=4){
   const x=i/buf.length*w,y=h-(buf[i]/255)*h*.95;
   i===0?g.moveTo(x,y):g.lineTo(x,y);
  }
  g.stroke();
 }
 {
  const{g,w,h}=fitCanvas($('cvOsc'));
  g.fillStyle='#02050a';g.fillRect(0,0,w,h);
  if(!timeBuf||timeBuf.length!==an.fftSize)timeBuf=new Float32Array(an.fftSize);
  an.getFloatTimeDomainData(timeBuf);
  const buf=timeBuf;
  g.strokeStyle='#3aff8e';g.lineWidth=1.5;g.beginPath();
  for(let i=0;i<buf.length;i+=2){
   const x=i/buf.length*w,y=h/2+buf[i]*h*.48;
   i===0?g.moveTo(x,y):g.lineTo(x,y);
  }
  g.stroke();
 }
 {
  const{g,w,h}=fitCanvas($('cvVu'));
  g.fillStyle='#02050a';g.fillRect(0,0,w,h);
  const draw=(an2,x,w2,col)=>{
   if(!an2)return;
   const buf=new Float32Array(an2.fftSize);
   an2.getFloatTimeDomainData(buf);
   let sum=0;for(let i=0;i<buf.length;i++)sum+=buf[i]*buf[i];
   const rms=Math.sqrt(sum/buf.length);
   const db=20*Math.log10(rms||1e-6);
   const p=clamp((db+60)/60,0,1);
   const bh=p*h;
   g.fillStyle=col;g.fillRect(x,h-bh,w2,bh);
   g.fillStyle=bh>14?'#0b1520':'#c7d6e4';g.font='9px monospace';
   g.fillText(p>.985?'PEAK':db.toFixed(0)+' dB',x+2,h-4);
  };
  const bw=w/2-10;
  draw(engine.aL,10,bw,'#00e5ff');
  draw(engine.aR,20+bw,bw,'#ff2d78');
 }
 {
  const{g,w,h}=fitCanvas($('cvWav'));
  g.fillStyle='#02050a';g.fillRect(0,0,w,h);
  const buf=engine.lastRecBuffer;
  if(!buf){g.fillStyle='#5c7186';g.font='11px monospace';g.fillText('Sin grabación aún',12,h/2);return;}
  g.strokeStyle='#ffd23a';g.beginPath();
  const step=Math.max(1,Math.floor(buf.length/w));
  for(let x=0;x<w;x++){
   let mn=1,mx=-1;
   const s0=Math.floor(x/w*buf.length);
   for(let i=0;i<step;i+=8){const v=buf.getChannelData(0)[s0+i]||0;if(v<mn)mn=v;if(v>mx)mx=v;}
   g.moveTo(x,h/2+mn*h*.48);g.lineTo(x,h/2+mx*h*.48);
  }
  g.stroke();
 }
}
function rafLoop(){
 if(document.hidden){setTimeout(rafLoop,250);return;}
 requestAnimationFrame(rafLoop);
 if(engine.ready){
  const now=engine.ctx.currentTime;
  while(transport.queue.length&&transport.queue[0].t<=now+.012){
   const it=transport.queue.shift();transport.cur=it;
   setPlayhead(it.pos);
   $('lcd').textContent='STEP '+String(it.pos+1).padStart(2,'0')+' / '+state.steps+' · '+state.bpm+' BPM';
  }
  while(transport.queue.length&&transport.queue[0].t<now-.5)transport.queue.shift();
 }
 if(state.view==='mix')mixMeters.forEach(mm=>{
  let p=0;
  if(mm.isMaster){
   const use=engine.aL;if(use){
    if(!mm.buf||mm.buf.length!==use.fftSize)mm.buf=new Float32Array(use.fftSize);
    use.getFloatTimeDomainData(mm.buf);
    let s=0;for(let i=0;i<mm.buf.length;i++)s+=mm.buf[i]*mm.buf[i];
    const db=20*Math.log10(Math.sqrt(s/mm.buf.length)||1e-6);
    p=clamp((db+60)/60,0,1);
   }
  }else if(mm.an){
    if(!mm.buf||mm.buf.length!==mm.an.fftSize)mm.buf=new Float32Array(mm.an.fftSize);
    mm.an.getFloatTimeDomainData(mm.buf);
    let s=0;for(let i=0;i<mm.buf.length;i++)s+=mm.buf[i]*mm.buf[i];
    const db=20*Math.log10(Math.sqrt(s/mm.buf.length)||1e-6);
    p=clamp((db+60)/60,0,1);
  }
  mm.fill.style.transform='scaleY('+p.toFixed(3)+')';
 });
 if(state.view==='viz')drawViz();
}

function serialize(){
 return JSON.stringify({app:'nexus-groove-station',ver:1,
  state:{...state,samples:[...engine.samples.entries()].map(([id,s])=>({id,name:s.name,data:s.raw?ab2b64(s.raw):null}))}});
}
async function applyProject(json){
 let previo=null;
 const nuevas=[];
 try{
  const obj=JSON.parse(json);
  const st=obj.state||obj;
  if(!st.pattern||typeof st.pattern!=='object')throw new Error('JSON no válido');
  if(obj.app&&obj.app!=='nexus-groove-station')throw new Error('Archivo no es un proyecto NEXUS');
  if(![16,32,64].includes(+st.steps))throw new Error('Número de pasos inválido');
  transport.stop();
  previo={state,samples:new Map(engine.samples)};
  if(Array.isArray(st.samples))engine.samples.clear();
  const keepKb=state.kb;
  state=mergeState(st);
  if(!st.kb)state.kb=keepKb;
  let descartadas=0;
  if(Array.isArray(st.samples)){
   for(const s of st.samples){
    if(typeof s?.id!=='string'||typeof s.data!=='string'){descartadas++;continue;}
    try{
     const buf=await engine.ctx.decodeAudioData(b642ab(s.data).slice(0));
     const name=String(s.name??'MUESTRA');
     engine.samples.set(s.id,{name,buffer:buf,dur:buf.duration,raw:b642ab(s.data)});nuevas.push({id:s.id,name,data:s.data});
    }catch(e){descartadas++;}
   }
  }
  rebuildAll();
  if(Array.isArray(st.samples))db.replaceAll('samples',nuevas).catch(()=>toast('No se pudieron guardar las muestras','err'));
  if(!descartadas)toast('Proyecto cargado','ok');
  else toast('Proyecto cargado; '+(descartadas===1?'se descartó 1 muestra que no se pudo leer':'se descartaron '+descartadas+' muestras que no se pudieron leer'),'err');
 }catch(e){
  if(previo){state=previo.state;engine.samples=previo.samples;rebuildAll();}
  toast('No se pudo importar: '+e.message,'err');
 }
}
async function refreshProjects(){
 const list=$('prjList');list.innerHTML='';
 try{
  await db.open();
  const recs=await db.all('projects');
  recs.sort((a,b)=>b.time-a.time).forEach(p=>{
   const d=document.createElement('div');d.className='prow';
   const nm=document.createElement('span');nm.style.flex='1';nm.textContent=p.name+' · '+new Date(p.time).toLocaleString();
   const load=document.createElement('button');load.textContent='Abrir';
   load.addEventListener('click',()=>{if(confirm('¿Abrir «'+p.name+'»? Se reemplazarán el proyecto actual y sus muestras.'))applyProject(p.data);});
   const del=document.createElement('button');del.textContent='Borrar';del.style.borderColor='var(--rd)';del.style.color='var(--rd)';
   del.addEventListener('click',async()=>{if(!confirm('¿Borrar el proyecto «'+p.name+'»?'))return;await db.del('projects',p.id);refreshProjects();});
   d.append(nm,load,del);list.appendChild(d);
  });
  if(!recs.length)list.innerHTML='<span class="hint">Sin proyectos guardados aún.</span>';
 }catch(e){list.innerHTML='<span class="hint">IndexedDB no disponible.</span>';}
}
async function refreshRecs(){
 const list=$('recList');list.innerHTML='';
 try{
  await db.open();
  const recs=await db.all('recordings');
  recs.sort((a,b)=>b.time-a.time).forEach(r=>{
   const d=document.createElement('div');d.className='prow';
   const nm=document.createElement('span');nm.style.flex='1';nm.textContent=r.name;
   const play=document.createElement('button');play.textContent='Escuchar';
   play.addEventListener('click',()=>{
    const url=URL.createObjectURL(r.blob);
    const a=new Audio(url);
    a.onended=()=>URL.revokeObjectURL(url);
    a.play().catch(()=>URL.revokeObjectURL(url));
   });
   const wave=document.createElement('button');wave.textContent='Forma de onda';
   wave.addEventListener('click',async()=>{
    try{engine.lastRecBuffer=await engine.ctx.decodeAudioData(await r.blob.arrayBuffer());toast('Forma de onda cargada en Visuales','ok');}catch(e){toast('No se pudo decodificar','err');}
   });
   const dl=document.createElement('button');dl.textContent='Descargar';
   dl.addEventListener('click',()=>download(r.name,r.blob));
   const del=document.createElement('button');del.textContent='Borrar';del.style.borderColor='var(--rd)';del.style.color='var(--rd)';
   del.addEventListener('click',async()=>{if(!confirm('¿Borrar la grabación «'+r.name+'»?'))return;await db.del('recordings',r.id);refreshRecs();});
   d.append(nm,play,wave,dl,del);list.appendChild(d);
  });
  if(!recs.length)list.innerHTML='<span class="hint">Sin grabaciones. Pulsa REC en el transporte.</span>';
 }catch(e){list.innerHTML='<span class="hint">IndexedDB no disponible.</span>';}
}

function fillPanel(){
 const g=$('techGrid');g.innerHTML='';
 const kv=(k,v)=>{const s=document.createElement('span');s.textContent=k;const b=document.createElement('b');b.textContent=v;g.append(s,b);};
 if(engine.ready){
  const c=engine.ctx;
  kv('AudioContext',c.state);
  kv('Sample Rate',(c.sampleRate/1000).toFixed(1)+' kHz');
  kv('Base Latency',c.baseLatency?(c.baseLatency*1000).toFixed(1)+' ms':'n/d');
  kv('Output Latency',c.outputLatency?(c.outputLatency*1000).toFixed(1)+' ms':'n/d');
  kv('Latencia estimada',((c.baseLatency||0)+(c.outputLatency||0))*1000?( ( ((c.baseLatency||0)+(c.outputLatency||0))*1000).toFixed(1)+' ms'):'n/d');
  kv('Canales de salida',c.destination.maxChannelCount);
 }
 kv('Web MIDI','requestMIDIAccess'in navigator?'soportado':'no soportado');
 kv('MediaRecorder',window.MediaRecorder?'soportado':'no soportado');
 kv('Navegador',navigator.userAgent.split(')')[0].split('(').pop()||'n/d');
 const caps=[
  ['StereoPannerNode',!!(window.AudioContext||window.webkitAudioContext)&&(engine.ctx?'createStereoPanner'in engine.ctx:false)],
  ['ConvolverNode (reverb)',engine.ready&&!!engine.conv],
  ['WaveShaperNode (distorsión)',engine.ready&&!!engine.dist],
  ['DynamicsCompressorNode',engine.ready&&!!engine.comp],
  ['AnalyserNode (FFT)',engine.ready&&!!engine.analyser],
  ['MediaStreamDestination',engine.ready&&!!engine.msDest],
  ['decodeAudioData',engine.ready],
  ['IndexedDB',!!window.indexedDB],
  ['Service Worker','serviceWorker'in navigator],
  ['Web MIDI','requestMIDIAccess'in navigator],
  ['MediaRecorder',!!window.MediaRecorder]
 ];
 const cl=$('capList');cl.innerHTML='<h4>Capacidades Web Audio / Plataforma</h4>';
 caps.forEach(([k,ok])=>{
  const d=document.createElement('div');d.className='capline '+(ok?'ok':'no');
  d.textContent=(ok?'[SÍ] ':'[NO] ')+k;cl.appendChild(d);
 });
}
function runBenchmark(){
 const out=$('benchOut');out.innerHTML='';
 const kv=(k,v)=>{const s=document.createElement('span');s.textContent=k;const b=document.createElement('b');b.textContent=v;out.append(s,b);};
 let last=performance.now(),min=1e9,max=0,sum=0,n=0;
 const t0=last;
 while(performance.now()-t0<40){
  const t=performance.now(),d=t-last;last=t;
  if(d>0){min=Math.min(min,d);max=Math.max(max,d);sum+=d;n++;}
 }
 kv('Resolución timer',(sum/Math.max(1,n)).toFixed(3)+' ms (min '+min.toFixed(3)+')');
 const start=performance.now();let ticks=0;
 const iv=setInterval(()=>{ticks++;if(ticks>=25){clearInterval(iv);
  const real=performance.now()-start,ideal=25*25;
  kv('Deriva de planificación',(real-ideal).toFixed(1)+' ms / 625 ms');
  if(engine.ready){
   const c=engine.ctx;
   kv('Latencia total estimada',(((c.baseLatency||0)+(c.outputLatency||0))*1000).toFixed(1)+' ms');
   kv('Tamaño FFT',engine.analyser.fftSize);
   kv('Tasa de muestreo efectiva',(c.sampleRate/1000).toFixed(1)+' kHz');
  }
 }},25);
}

const pwa={deferred:null};
function initPWA(){
 const st=$('pwaStat');
 let base=st.textContent,red='';
 const upd=txt=>{base=txt;st.textContent=base+red;};
 if('serviceWorker'in navigator){
  navigator.serviceWorker.register('../../../service-worker.js').then(()=>upd('Service Worker: registrado · instalación disponible'))
   .catch(()=>upd('Service Worker: modo de un solo archivo (funciona offline tras la primera carga)'));
 }else upd('Service Worker: no soportado en este navegador');
 window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();pwa.deferred=e;$('installBtn').hidden=false;});
 $('installBtn').addEventListener('click',()=>{if(pwa.deferred){pwa.deferred.prompt();pwa.deferred=null;$('installBtn').hidden=true;}});
 const updNet=()=>{red=' '+(navigator.onLine?'· en línea':'· sin conexión (modo offline OK)');upd(base);};
 window.addEventListener('online',updNet);window.addEventListener('offline',updNet);
}

let saveT=null;
const SAVE_KEY='nexus-gs-autosave';
let lastSaved=null;
function snapshot(){const{samples,...rest}=state;return JSON.stringify(rest);}
function saveNow(){
 clearTimeout(saveT);
 try{
  const raw=snapshot();
  if(raw===lastSaved)return;
  localStorage.setItem(SAVE_KEY,raw);
  lastSaved=raw;
 }catch(e){}
}
function saveSoon(){
 clearTimeout(saveT);
 saveT=setTimeout(saveNow,800);
}
function loadAutosave(){
 try{
  const raw=localStorage.getItem(SAVE_KEY);
  if(!raw)return false;
  const st=JSON.parse(raw);
  if(!st||!st.pattern||typeof st.pattern!=='object')return false;
  if(st.steps!==undefined&&![16,32,64].includes(+st.steps))return false;
  state=mergeState(st);
  return true;
 }catch(e){return false;}
}

function applyMode(){
 const beg=state.mode==='beg';
 document.body.classList.toggle('mode-beg',beg);
 $('mBeg').classList.toggle('on',beg);
 $('mAdv').classList.toggle('on',!beg);
 if(beg&&!['seq','pad'].includes(state.view))showView('seq');
}
function showView(v){
 state.view=v;
 document.querySelectorAll('#tabs button').forEach(b=>b.classList.toggle('on',b.dataset.view===v));
 document.querySelectorAll('.view').forEach(s=>s.classList.toggle('on',s.id==='view-'+v));
 if(v==='sys')fillPanel();
 if(v==='mix')buildMixer();
 if(v==='seq')syncTrackHeads();
 if(v==='prj'){refreshProjects();refreshRecs();}
 if(v==='syn')buildKbd();
}
function loadDemo(key){
 const d=DEMOS[key];if(!d)return;
 transport.stop();
 setStepCount(16);state.bpm=d.bpm;setBpm(d.bpm,true);
 setSwing(d.swing);
 TRACKS.forEach(t=>state.pattern[t.id].fill(0));
 for(let r=0;r<36;r++)state.roll[r].fill(0);
 Object.entries(d.p).forEach(([tid,steps])=>{
  steps.forEach(([s,v])=>{if(s<64)state.pattern[tid][s]=v;});
 });
 d.roll.forEach(([r,s])=>{if(r<36&&s<64)state.roll[r][s]=1;});
 refreshCells();refreshRoll();
 toast('Patrón '+key.toUpperCase()+' cargado','ok');
 saveSoon();
}
function rebuildAll(){
 setBpm(state.bpm,true);setSwing(state.swing);setGroove(state.groove);
 $('stepsSel').value=String(state.steps);
 buildSeq();buildPads();padSourceList();refreshSampler();
 buildRoll();buildKbd();buildSynth();buildMixer();buildFX();buildAuto();$('loopBtn').classList.toggle('on',state.loopOn);
 applyMode();showView(state.view||'seq');
 engine.applyMix();engine.applyFX();
 engine.setMasterVolume(state.master.v,true);engine.setMasterPan(state.master.p,true);
}

const heldKeys=new Map();
function wireShortcuts(){
 document.addEventListener('click',e=>{if(e.detail)e.target.closest('button')?.blur();});
 document.addEventListener('keydown',e=>{
  if(e.target.matches('input:not([type=range]),select,textarea,button')||(e.target.type==='range'&&e.key.startsWith('Arrow')))return;
  if(e.ctrlKey||e.metaKey||e.altKey)return;
  if(e.code==='Space'){e.preventDefault();transport.playing?transport.stop():transport.start();return;}
  if(e.key==='Escape'){engine.panic();toast('Pánico: voces silenciadas');return;}
  if(e.repeat)return;
  if(e.key>='1'&&e.key<='8'){const i=+e.key-1;triggerPad(i);return;}
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'||e.key==='ArrowUp'||e.key==='ArrowDown'){
   if(state.view!=='seq')return;
   e.preventDefault();
   if(e.key==='ArrowLeft')cursorS=Math.max(0,cursorS-1);
   if(e.key==='ArrowRight')cursorS=Math.min(state.steps-1,cursorS+1);
   if(e.key==='ArrowUp')cursorT=Math.max(0,cursorT-1);
   if(e.key==='ArrowDown')cursorT=Math.min(TRACKS.length-1,cursorT+1);
   updateCursor();return;
  }
  if(e.key==='Enter'){if(state.view!=='seq')return;e.preventDefault();
   const tr=TRACKS[cursorT],v=state.pattern[tr.id][cursorS]>0?0:.85;
   state.pattern[tr.id][cursorS]=v;
   v>0?paintCell(cells[cursorT][cursorS],tr.c,v):clearCell(cells[cursorT][cursorS]);
   saveSoon();
   return;
  }
  const off=KEYMAP[e.key.toLowerCase()];
  if(off!==undefined&&!heldKeys.has(e.key.toLowerCase())){
   heldKeys.set(e.key.toLowerCase(),state.kb+off);
   engine.resume();
   engine.noteOn(state.kb+off,.9);
  }
 });
 document.addEventListener('keyup',e=>{
  const off=KEYMAP[e.key.toLowerCase()];
  const hk=e.key.toLowerCase();if(heldKeys.has(hk)){engine.noteOff(heldKeys.get(hk));heldKeys.delete(hk);}
 });
}

function wireUI(){
 document.querySelectorAll('#tabs button').forEach(b=>b.addEventListener('click',()=>showView(b.dataset.view)));
 $('mBeg').addEventListener('click',()=>{state.mode='beg';applyMode();saveSoon();});
 $('mAdv').addEventListener('click',()=>{state.mode='adv';applyMode();saveSoon();});
 $('btnPlay').addEventListener('click',()=>transport.playing?transport.stop():transport.start());
 $('btnStop').addEventListener('click',()=>transport.stop());
 $('btnRec').addEventListener('click',()=>{
  if(engine.recorder){engine.recStop();$('btnRec').classList.remove('on');toast('Deteniendo grabación…');}
  else{if(engine.recStart())$('btnRec').classList.add('on');}
 });
 $('bpmSlider').addEventListener('input',e=>setBpm(+e.target.value));
 $('bpmDn').addEventListener('click',()=>setBpm(state.bpm-1));
 $('bpmUp').addEventListener('click',()=>setBpm(state.bpm+1));
 $('swingSlider').addEventListener('input',e=>setSwing(+e.target.value));
 $('grooveSlider').addEventListener('input',e=>setGroove(+e.target.value));
 $('stepsSel').addEventListener('change',e=>setStepCount(+e.target.value));
 $('loopBtn').addEventListener('click',()=>{state.loopOn=!state.loopOn;$('loopBtn').classList.toggle('on',state.loopOn);saveSoon();});
 $('demoSel').addEventListener('change',e=>{if(e.target.value&&confirm('¿Cargar la demo? Se reemplazarán el patrón y el piano roll.'))loadDemo(e.target.value);e.target.value='';});
 $('padAssign').addEventListener('click',()=>setPadMode(padMode==='assign'?null:'assign'));
 $('padErase').addEventListener('click',()=>setPadMode(padMode==='erase'?null:'erase'));
 $('loopEndBtn').addEventListener('click',()=>$('loopEndBtn').classList.toggle('on'));
 $('smpFile').addEventListener('change',e=>{[...e.target.files].forEach(addSampleFile);e.target.value='';});
 $('midiBtn').addEventListener('click',initMIDI);
 $('kbDn').addEventListener('click',()=>{state.kb=clamp(state.kb-12,24,72);buildKbd();saveSoon();});
 $('kbUp').addEventListener('click',()=>{state.kb=clamp(state.kb+12,24,72);buildKbd();saveSoon();});
 $('benchBtn').addEventListener('click',runBenchmark);
 $('prjNew').addEventListener('click',()=>{if(!confirm('¿Crear un proyecto nuevo? Se reemplazará el proyecto actual.'))return;transport.stop();state=defaultState();rebuildAll();toast('Proyecto nuevo','ok');});
 $('prjSave').addEventListener('click',async()=>{
  const name=$('prjName').value.trim()||'proyecto-'+new Date().toLocaleString();
  try{await db.put('projects',{id:uid(),name,time:Date.now(),data:serialize()});refreshProjects();toast('Proyecto guardado','ok');}
  catch(e){toast('No se pudo guardar: '+e.message,'err');}
 });
 $('prjExp').addEventListener('click',()=>{
  download('nexus-proyecto.json',new Blob([serialize()],{type:'application/json'}));
 });
 $('prjImp').addEventListener('change',async e=>{
  const f=e.target.files[0];if(!f)return;
  if(confirm('¿Importar «'+f.name+'»? Se reemplazarán el proyecto actual y sus muestras.'))applyProject(await f.text());e.target.value='';
 });
 document.addEventListener('pointerdown',()=>engine.resume(),{passive:true});
 window.addEventListener('mouseup',()=>{painting=false;});
 window.addEventListener('blur',()=>{if(engine.ready)engine.panic();heldKeys.clear();});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)return;if(transport.playing)transport.stop();saveNow();});
 window.addEventListener('pagehide',saveNow);
}

const TOGGLES='.msbtn,.wavebtn,.tg,#loopBtn,#loopEndBtn,#padAssign,#padErase,#mBeg,#mAdv,#tabs button,#btnRec,#btnPlay';
function syncPressed(){document.querySelectorAll(TOGGLES).forEach(b=>b.setAttribute('aria-pressed',String(b.classList.contains('on'))));}
new MutationObserver(syncPressed).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['class']});

(async function init(){
 try{
  engine.init();
 }catch(e){toast('Error crítico de audio','err');}
 let had=loadAutosave();
 try{
  rebuildAll();
 }catch(e){
  had=false;state=defaultState();
  try{localStorage.removeItem(SAVE_KEY);}catch(err){}
  rebuildAll();
  toast('Sesión anterior dañada: se descartó','err');
 }
 lastSaved=snapshot();
 wireUI();wireShortcuts();wireKbd();
 fillPanel();initPWA();
 rafLoop();
 try{
  await db.open();
  await loadSamplesFromIDB();
  if(had)toast('Sesión anterior restaurada','ok');
 }catch(e){}
 if('requestMIDIAccess'in navigator)$('midiList').innerHTML='<span class="hint">Pulsa «Buscar dispositivos MIDI» para activar MIDI.</span>';
 else $('midiList').innerHTML='<span class="hint">Web MIDI no está disponible en este navegador. Puedes usar el teclado en pantalla y el ratón sin problemas.</span>';
})();
})();
