const $ = id => document.getElementById(id);
const page = document.documentElement;
const text = $('docContent');
const titleField = $('name');
// Compatibilidad con navegadores sin ajuste nativo al contenido.
function fitSheet() {
  if (CSS.supports('field-sizing','content')) return;
  const y = window.scrollY;
  text.style.height='auto';
  text.style.height=`${text.scrollHeight}px`;
  window.scrollTo(0,y);
}
text.addEventListener('input',fitSheet);
window.addEventListener('resize',fitSheet);
function showDate(date) {
  $('docDate').textContent = new Date(date).toLocaleDateString('es-ES', {
    day:'numeric', month:'long', year:'numeric'
  });
}
showDate(Date.now());
function count() {
  const words = text.value.match(/\S+/gu)?.length || 0;
  const chars = Array.from(text.value).length;
  $('counts').textContent = `${words} palabra${words===1?'':'s'} · ${chars} ${chars===1?'carácter':'caracteres'}`;
}
let frame;
text.addEventListener('input', () => {
  cancelAnimationFrame(frame);
  frame = requestAnimationFrame(count);
});
titleField.addEventListener('keydown', event => {
  if (event.key === 'Enter' && !event.isComposing) text.focus();
});
document.querySelectorAll('button[title]').forEach(button => {
  button.setAttribute('aria-label',button.title);
});
$('theme').onclick = () => {
  const dark = page.classList.toggle('dark');
  $('theme').title = dark ? 'Modo claro' : 'Modo oscuro';
};
$('size').oninput = () => {
  text.style.setProperty('--size', `${$('size').value}px`);
  fitSheet();
};
$('spell').onchange = () => text.spellcheck = $('spell').checked;
const expandBtn = $('expand');
let nativeFullscreen = false;

function updateExpandButton() {
  const on = page.classList.contains('focus');
  expandBtn.title = on ? 'Salir de pantalla completa' : 'Pantalla completa';
  expandBtn.setAttribute('aria-label', expandBtn.title);
}

async function enterFullscreen() {
  page.classList.add('focus');
  updateExpandButton();
  fitSheet();
  if (document.fullscreenEnabled && page.requestFullscreen) {
    try {
      await page.requestFullscreen();
      // Si se salió mientras se activaba, cerrar también la pantalla completa nativa.
      if (!page.classList.contains('focus')) {
        if (document.fullscreenElement) await document.exitFullscreen();
      } else {
        nativeFullscreen = true;
      }
    } catch {
      nativeFullscreen = false;
    }
  }
  text.focus({preventScroll:true});
}

async function exitFullscreen() {
  nativeFullscreen = false;
  page.classList.remove('focus');
  updateExpandButton();
  fitSheet();
  if (document.fullscreenElement) {
    try { await document.exitFullscreen(); } catch {}
  }
  text.focus({preventScroll:true});
}

expandBtn.onclick = () => {
  if (page.classList.contains('focus')) exitFullscreen();
  else enterFullscreen();
};

// Si el usuario sale con Esc o con el gesto del navegador, sincronizar la interfaz.
document.addEventListener('fullscreenchange', () => {
  if (!document.fullscreenElement && nativeFullscreen) {
    nativeFullscreen = false;
    page.classList.remove('focus');
    updateExpandButton();
    fitSheet();
  }
});

document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && page.classList.contains('focus')) {
    e.preventDefault();
    exitFullscreen();
  }
});
updateExpandButton();

const prefix='mochytype:doc:';
const last='mochytype:last';
const fresh=()=>({
  id:crypto.randomUUID?.() ?? crypto.getRandomValues(new Uint32Array(4)).join('-'),
  created:Date.now(),title:'',body:''
});
let active, dirty=false, timer;
function displayName(doc) {
  return doc.title.trim() || doc.body.trim().split('\n')[0].slice(0,65) || 'Sin título';
}
function status(message,ok=false) {
  $('saved').textContent=message;
  $('saved').classList.toggle('ok',ok);
  $('saved').title=message;
}
function readDoc(id) {
  return JSON.parse(localStorage.getItem(prefix+id));
}
function save() {
  clearTimeout(timer);
  if (!dirty) return true;
  try {
    const prior=readDoc(active.id);
    // Si otra pestaña cambió el original, conservar las dos versiones.
    if (prior && prior.updated!==active.updated) active={...fresh()};
    const doc={...active,updated:Date.now(),title:titleField.value,body:text.value};
    localStorage.setItem(prefix+doc.id,JSON.stringify(doc));
    active=doc;
    localStorage.setItem(last,active.id);
    dirty=false;
    status('Guardado',true);
    return true;
  } catch {
    status('Sin guardar · descarga una copia');
    return false;
  }
}
function openDoc(doc) {
  active=doc;
  titleField.value=doc.title;
  text.value=doc.body;
  text.setSelectionRange(0,0);
  fitSheet();
  showDate(doc.created);
  count();
  status(doc.updated?'Guardado':'',!!doc.updated);
  try {if(doc.updated) localStorage.setItem(last,doc.id);} catch {status('Guardado no disponible');}
  $('library').hidePopover();
  text.focus({preventScroll:true});
  window.scrollTo(0,0);
}
for (const field of [titleField,text]) {
  field.addEventListener('input',()=>{
    if (!dirty) status('Guardando…');
    dirty=true;
    clearTimeout(timer);
    timer=setTimeout(save,300);
  });
  field.addEventListener('blur',save);
}
window.addEventListener('pagehide',save);
document.addEventListener('visibilitychange',()=>{if(document.hidden) save();});
$('create').onclick=()=>{
  if (save()) {
    openDoc(fresh());
    dirty=true;
    save();
    titleField.focus();
  }
};
$('library').addEventListener('beforetoggle',event=>{
  if (event.newState!=='open') return;
  save();
  const list=$('list');
  list.replaceChildren();
  try {
    const docs=Object.keys(localStorage).filter(k=>k.startsWith(prefix))
      .map(k=>readDoc(k.slice(prefix.length))).sort((a,b)=>b.updated-a.updated);
    if (!docs.length) list.textContent='Tus textos aparecerán aquí al escribir.';
    for (const doc of docs) {
      const button=document.createElement('button');
      button.textContent=displayName(doc);
      button.setAttribute('aria-pressed',doc.id===active.id);
      const detail=document.createElement('small');
      detail.textContent=new Date(doc.updated).toLocaleString('es-ES');
      button.append(detail);
      button.onclick=()=>{if(save()) openDoc(readDoc(doc.id) || doc);};
      list.append(button);
    }
  } catch {list.textContent='No se pudo acceder al almacenamiento local.';}
});
$('download').onclick=()=>{
  const link=document.createElement('a');
  link.download=(titleField.value.trim() || 'Mochytype')+'.txt';
  link.href=URL.createObjectURL(new Blob([text.value],{type:'text/plain;charset=utf-8'}));
  link.click();
  setTimeout(()=>URL.revokeObjectURL(link.href),10000);
};
try {openDoc(readDoc(localStorage.getItem(last)) || fresh());}
catch {openDoc(fresh());status('Revisa el almacenamiento local');}
