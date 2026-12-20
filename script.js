// Las muestras se decodifican una vez. Nunca se encolan pulsaciones durante la carga.
const profiles = {
  machine:'Máquina de escribir', blue:'Mecánico · Clicky',
  brown:'Mecánico · Táctil', red:'Mecánico · Lineal',
  soft:'Escritura suave', silent:'Silencioso'
};
const prefs = {profile:'machine',volume:55,enabled:true,special:true,rain:false};
const samples = new Map();
const loading = new Map();
let ctx, master, ambience;
function ready() {
  if (!ctx) {
    ctx = new AudioContext({latencyHint:'interactive'});
    master = ctx.createGain();
    master.connect(ctx.destination);
    master.gain.value = prefs.volume / 100;
  }
  if (ctx.state === 'suspended') ctx.resume();
}
function preload(profile) {
  if (profile === 'silent') return Promise.resolve();
  const bank = profile === 'soft' ? 'red' : profile;
  if (loading.has(bank)) return loading.get(bank);
  const files = bank === 'machine'
    ? [...Array.from({length:32},(_,i)=>`typewriter${i}.wav`),'return.mp3','space-bar.mp3','backspace.mp3']
    : Array.from({length:7},(_,i)=>bank+i+'.wav');
  const decoder = new OfflineAudioContext(1,1,44100);
  const task = Promise.all(files.map(async file => {
    const res = await fetch('sounds/'+file);
    if (!res.ok) throw Error(file);
    const buffer = await decoder.decodeAudioData(await res.arrayBuffer());
    const data = buffer.getChannelData(0);
    let peak = 0;
    for (const x of data) peak = Math.max(peak,Math.abs(x));
    const start = data.findIndex(x=>Math.abs(x)>peak*.045);
    return {buffer, offset:Math.max(0,start/buffer.sampleRate-.002),peak};
  })).then(bankSamples=>samples.set(bank,bankSamples)).catch(err=>{
    loading.delete(bank);
    $('mode').textContent='Audio no disponible';
    console.error(err);
  });
  loading.set(bank,task);
  return task;
}
const voices = new Set();
let lastMachineSample = -1;
function stopVoice(v) {
  voices.delete(v);
  v.gain.gain.setTargetAtTime(0,ctx.currentTime,.004);
  v.source.stop(ctx.currentTime+.02);
}
function strike(key,profile=prefs.profile,preview=false) {
  if ((!preview && !prefs.enabled) || !prefs.volume || profile==='silent') return;
  const special = ['Enter',' ','Backspace','Delete'].indexOf(key);
  if (special>=0 && !prefs.special) return;
  const soft = profile==='soft';
  const bank = samples.get(soft?'red':profile);
  if (!bank) return;
  ready();
  let index = special<0 ? key.codePointAt(0)%(bank.length-3) : bank.length-3+Math.min(special,2);
  if (profile==='machine' && special<0 && index===lastMachineSample) {
    index=(index+1+Math.floor(Math.random()*5))%(bank.length-3);
  }
  if (profile==='machine' && special<0) lastMachineSample=index;
  const {buffer,offset,peak} = bank[index];
  const carriage = special===0 && profile==='machine';
  for (const v of voices) {
    if (v.carriage && carriage || voices.size>=3) stopVoice(v);
  }
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  source.playbackRate.value = (soft ? .84 : 1)*(special<0 ? .9+Math.random()*.16 : 1);
  const gain = ctx.createGain();
  gain.gain.value = (soft ? .18 : .43)/Math.max(.1,peak);
  if (soft) {
    const filter = ctx.createBiquadFilter();
    filter.frequency.value = 1450;
    source.connect(filter).connect(gain);
  } else source.connect(gain);
  gain.connect(master);
  const voice = {source,gain,carriage};
  voices.add(voice);
  source.onended = () => voices.delete(voice);
  source.start(0,offset);
}
for (const field of [text,titleField]) {
  field.addEventListener('keydown',e=>{
    if (!e.isTrusted || e.repeat || e.ctrlKey || e.altKey || e.metaKey || e.isComposing) return;
    if (e.key.length===1 || ['Backspace','Delete','Enter'].includes(e.key)) strike(e.key);
  });
}
// Ruido filtrado con una envolvente lenta, independiente de las teclas.
function rain() {
  if (ambience) {
    ambience.gain.gain.setTargetAtTime(0,ctx.currentTime,.09);
    ambience.source.stop(ctx.currentTime+.5);
    ambience = null;
  }
  if (!prefs.rain || prefs.profile==='silent') return;
  ready();
  const buffer = ctx.createBuffer(2,ctx.sampleRate*6,ctx.sampleRate);
  for (let channel=0;channel<2;channel++) {
    const data = buffer.getChannelData(channel);
    let low=0;
    for (let i=0;i<data.length;i++) {
      const noise = Math.random()*2-1;
      low = low*.977+noise*.023;
      data[i] = (low*4+noise*.14)*(.9+.1*Math.sin(i/data.length*2*Math.PI));
    }
  }
  const source=ctx.createBufferSource(), gain=ctx.createGain();
  source.buffer=buffer;
  source.loop=true;
  gain.gain.value=0;
  gain.gain.setTargetAtTime(.11,ctx.currentTime,.3);
  source.connect(gain).connect(master);
  source.start();
  ambience={source,gain};
}
try {
  Object.assign(prefs,JSON.parse(localStorage.getItem('mochytype:settings')));
} catch {}
if (!Object.hasOwn(profiles,prefs.profile)) prefs.profile='machine';
function remember() {
  prefs.dark=page.classList.contains('dark');
  prefs.size=$('size').value;
  prefs.spell=$('spell').checked;
  try {localStorage.setItem('mochytype:settings',JSON.stringify(prefs));} catch {}
}
if (prefs.dark) $('theme').click();
if (prefs.size) {
  $('size').value=prefs.size;
  $('size').oninput();
}
$('spell').checked=prefs.spell!==false;
$('spell').onchange();
for (const key of ['theme','expand']) {
  $(key).addEventListener('click',()=>{
    $(key).setAttribute('aria-label',$(key).title);
    remember();
  });
  $(key).setAttribute('aria-label',$(key).title);
}
$('settings').addEventListener('input',remember);
function updateAudio() {
  $('mode').textContent=prefs.enabled ? profiles[prefs.profile] : profiles.silent;
  $('percent').textContent=prefs.volume+'%';
  $('volume').value=prefs.volume;
  for (const key of ['enabled','special','rain']) $(key).checked=prefs[key];
  for (const option of document.querySelectorAll('[data-profile]')) {
    option.setAttribute('aria-pressed',option.dataset.profile===prefs.profile);
  }
  if (master) master.gain.setTargetAtTime(prefs.volume/100,ctx.currentTime,.01);
}
let demo=0;
function cancelDemo() {
  demo++;
  for (const voice of voices) stopVoice(voice);
}
function selectProfile(id) {
  cancelDemo();
  prefs.profile=id;
  prefs.enabled=id!=='silent';
  if (!prefs.enabled) prefs.rain=false;
  updateAudio();
  remember();
  if (Boolean(ambience)!==prefs.rain) rain();
  return preload(id);
}
for (const [id,label] of Object.entries(profiles)) {
  const row=document.createElement('div');
  const option=document.createElement('button');
  option.textContent=label;
  option.dataset.profile=id;
  option.onclick=()=>selectProfile(id);
  row.append(option);
  if (id!=='silent') {
    const preview=document.createElement('button');
    preview.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4v16l13-8Z"/></svg>';
    preview.title='Probar '+label;
    preview.setAttribute('aria-label',preview.title);
    preview.onclick=async()=>{
      ready();
      cancelDemo();
      const token=demo;
      await preload(id);
      ['a','s','d',' ','Enter'].forEach((key,i)=>{
        setTimeout(()=>{if(token===demo) strike(key,id,true);},i*165);
      });
    };
    row.append(preview);
  }
  $('profiles').append(row);
}
$('volume').oninput=()=>{
  prefs.volume=Number($('volume').value);
  updateAudio();
  remember();
};
for (const key of ['enabled','special','rain']) {
  $(key).onchange=()=>{
    cancelDemo();
    prefs[key]=$(key).checked;
    if (prefs.profile==='silent' && key!=='special') {
      prefs.profile='machine';
      preload(prefs.profile);
    }
    if (key==='rain') rain();
    updateAudio();
    remember();
  };
}
$('audio').addEventListener('beforetoggle',event=>{
  if (event.newState==='closed') cancelDemo();
  else Object.keys(profiles).forEach(preload);
});
function unlock() {
  if (prefs.rain && !ambience) rain();
  document.removeEventListener('pointerdown',unlock);
  document.removeEventListener('keydown',unlock);
}
document.addEventListener('pointerdown',unlock);
document.addEventListener('keydown',unlock);
updateAudio();
preload(prefs.profile);
