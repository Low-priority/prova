/* BB2 Shiny Hunt V2 — independent of the save reader and exploration storage. */
(()=>{
'use strict';
const KEY='bb2-shiny-hunt-v1', en=window.BB2_LANG==='en', t=(fr,eng)=>en?eng:fr;
const base=new URL('.',document.currentScript?.src||location.href);
const fmt=n=>n.toLocaleString(en?'en-GB':'fr-FR');
const cap=n=>Math.min(Number.MAX_SAFE_INTEGER,Math.max(0,Number.isSafeInteger(n)?n:0));
const norm=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
const el=(tag,cls,text)=>{const a=document.createElement(tag);if(cls)a.className=cls;if(text!==undefined)a.textContent=text;return a;};
const btn=(text,cls='bb2-sh-btn')=>{const b=el('button',cls,text);b.type='button';return b;};
function init(){
 const root=document.getElementById('pf-root'), dex=document.getElementById('dexdata');
 if(!root||!dex||!root.querySelector('.pf-heading')||document.getElementById('bb2-sh-dialog'))return false;
 const mons=JSON.parse(dex.textContent).mons, other=new Map((window.BB2_EN?.dex?.mons||[]).map(m=>[m.k,m]));
 if(!Array.isArray(mons)||!mons.length)throw new Error('Pokédex catalogue unavailable');
 const entries=mons.map(m=>({key:m.k,name:m.n,num:m.d,terms:norm([m.n,m.frName,other.get(m.k)?.n,other.get(m.k)?.frName,m.d,'#'+m.d].filter(Boolean).join(' '))}));
 const byKey=new Map(entries.map(m=>[m.key,m]));
 const s={target:null,counts:{},step:1,key:null,pad:null,paused:false,history:[],size:null};
 let storageOK=true, capture=null, frame=0, prevPads=new Map(), ready=false, heldKeys=new Set();
 try{
  const a=JSON.parse(localStorage.getItem(KEY)||'null');
  if(a&&typeof a==='object'){
   s.target=byKey.has(a.target)?a.target:null;
   for(const [k,v] of Object.entries(a.counts||{}))if(byKey.has(k)&&Number.isSafeInteger(v)&&v>=0)s.counts[k]=v;
   if(Number.isSafeInteger(a.step)&&a.step>=1&&a.step<=999)s.step=a.step;
   if(a.key&&typeof a.key.code==='string'&&typeof a.key.label==='string')s.key={code:a.key.code,label:a.key.label,ctrl:!!a.key.ctrl,alt:!!a.key.alt,shift:!!a.key.shift,meta:!!a.key.meta};
   if(a.pad&&Number.isInteger(a.pad.button)&&a.pad.button>=0&&typeof a.pad.id==='string')s.pad={id:a.pad.id,button:a.pad.button};
   s.paused=!!a.paused;
   if(Array.isArray(a.history))s.history=a.history.filter(h=>h&&typeof h.id==='string'&&byKey.has(h.key)&&Number.isSafeInteger(h.count)&&h.count>=0&&Number.isFinite(h.at));
   if(a.size&&Number.isFinite(a.size.w)&&Number.isFinite(a.size.h))s.size={w:a.size.w,h:a.size.h};
  }
 }catch{storageOK=false;}
 const style=el('link');style.rel='stylesheet';style.href=new URL('shiny-hunt.css?v=2',base).href;style.id='bb2-sh-styles';if(!document.getElementById(style.id))document.head.append(style);
 const launch=btn('✦ Shiny Hunt','bb2-sh-launch');launch.id='bb2-sh-launch';

 const modal=el('dialog','bb2-sh-dialog');modal.id='bb2-sh-dialog';modal.setAttribute('aria-labelledby','bb2-sh-title');
 const inner=el('div','bb2-sh-inner'), top=el('div','bb2-sh-top'), title=el('h2','', '✦ Shiny Hunt');title.id='bb2-sh-title';
 const close=btn('×','bb2-sh-close');close.setAttribute('aria-label',t('Fermer','Close'));const tools=el('div','bb2-sh-top-tools'), help=btn(t('Comment faire ?','How to set up?')), history=btn(t('Historique','History'));
 help.setAttribute('aria-expanded','false');history.setAttribute('aria-expanded','false');
 tools.append(help,history,close);top.append(title,tools);inner.append(top);
 const searchWrap=el('div','bb2-sh-search'), search=el('input','bb2-sh-input');search.type='search';search.placeholder=t('Rechercher un Pokémon…','Search for a Pokémon…');search.autocomplete='off';search.setAttribute('aria-label',search.placeholder);
 search.setAttribute('aria-controls','bb2-sh-results');
 const results=el('div','bb2-sh-results');results.id='bb2-sh-results';results.hidden=true;
 searchWrap.append(search,results);inner.append(searchWrap);
 const display=el('section','bb2-sh-display'), art=el('div','bb2-sh-art'), sprite=el('img','bb2-sh-sprite'), placeholder=el('span','bb2-sh-placeholder','✦');
 sprite.alt='';sprite.hidden=true;art.append(sprite,placeholder);
 const monName=el('strong','bb2-sh-name'), spriteNote=el('small','bb2-sh-sprite-note');spriteNote.hidden=true;
 const counterLabel=el('span','bb2-sh-muted',t('Rencontres','Encounters')), count=el('output','bb2-sh-count');count.setAttribute('aria-live','polite');count.setAttribute('aria-atomic','true');
 const actions=el('div','bb2-sh-actions'), minus=btn('−1'), plus=btn('+1','bb2-sh-btn bb2-sh-primary'), reset=btn('Reset');
 const got=btn(t('✦ Shiny capturé !','✦ Got it!'),'bb2-sh-btn bb2-sh-got');
 actions.append(minus,plus,reset);display.append(art,monName,spriteNote,counterLabel,count,actions,got);inner.append(display);
 const settings=el('div','bb2-sh-settings'), stepRow=el('div','bb2-sh-row',t('Rencontres par appui','Encounters per press')), step=el('input','bb2-sh-input bb2-sh-step');step.type='number';step.min='1';step.max='999';step.step='1';step.value=String(s.step);const stepBox=el('div','bb2-sh-stepbox'), arrows=el('div','bb2-sh-arrows'), up=btn('','bb2-sh-arrow bb2-sh-up'), down=btn('','bb2-sh-arrow bb2-sh-down');
 up.setAttribute('aria-label',t('Augmenter','Increase'));down.setAttribute('aria-label',t('Diminuer','Decrease'));
 step.setAttribute('aria-label',t('Rencontres par appui','Encounters per press'));arrows.append(up,down);stepBox.append(step,arrows);stepRow.append(stepBox);settings.append(stepRow);
 const keyRow=el('div','bb2-sh-row'), keyLabel=el('span','',t('Clavier','Keyboard')), keyBind=btn(''), keyClear=btn('×','bb2-sh-btn bb2-sh-clear');
 keyClear.setAttribute('aria-label',t('Supprimer le bind clavier','Clear keyboard binding'));keyRow.append(keyLabel,keyBind,keyClear);
 const padRow=el('div','bb2-sh-row'), padLabel=el('span','',t('Manette','Controller')), padBind=btn(''), padClear=btn('×','bb2-sh-btn bb2-sh-clear');
 padClear.setAttribute('aria-label',t('Supprimer le bind manette','Clear controller binding'));padRow.append(padLabel,padBind,padClear);
 const pause=btn('','bb2-sh-btn bb2-sh-pause'), hint=el('p','bb2-sh-hint'), connection=el('small','bb2-sh-muted'), warning=el('small','bb2-sh-warning');
 warning.hidden=true;
 settings.append(keyRow,padRow,connection,pause,hint,warning);inner.append(settings);
 const secondary=el('section','bb2-sh-secondary'), back=btn(t('← Retour au compteur','← Back to counter')), panelTitle=el('h3'), panelBody=el('div','bb2-sh-panel-body');
 secondary.hidden=true;secondary.append(back,panelTitle,panelBody);inner.append(secondary);
 modal.append(inner);document.body.append(modal);
 let panel=null;
 const helpText=[
  [t('Chasse par reset','Reset hunting'),t('Dans DeSmuME, activez Config → Background Input. Désactivez Background Pause si nécessaire. Activez View → Window Size → Always On Top (Afficher → Taille de la fenêtre → Toujours au premier plan).','In DeSmuME, enable Config → Background Input. Disable Background Pause if necessary. Enable View → Window Size → Always On Top.')],
  [t('Configurer le raccourci','Set up the shortcut'),t('Attribuez la même touche de reset dans l’émulateur et dans le compteur, au clavier ou à la manette. Gardez la documentation active au premier plan et l’émulateur visible par-dessus. Réglez le nombre de rencontres par appui selon le nombre de jeux lancés.','Assign the same reset key or controller button in your emulator and this tracker. Keep the documentation focused and the emulator visible above it. Set encounters per press to match the number of games running.')],
  [t('Chasse par chaîne','Chain hunting'),t('Pour une chaîne, désactivez de préférence Background Input et mettez les raccourcis du compteur en pause. Réglez les rencontres par appui sur 1 et comptez chaque rencontre manuellement (+1). Gardez Always On Top si vous n’avez pas de deuxième écran pour le compteur.','For chain hunting, preferably disable Background Input and pause tracker shortcuts. Set encounters per press to 1 and count each encounter manually (+1). Keep Always On Top if you do not have a second screen for the counter.')],
  [t('Shiny capturé','Shiny caught'),t('Confirmez la capture avec « Shiny capturé ! », puis sauvegardez en jeu. La prochaine lecture complète d’une sauvegarde récente confirmera ou retirera la déclaration provisoire dans le Profil.','Confirm the catch using “Got it!”, then save in-game. The next complete read of a recent save will verify or remove the provisional declaration from your profile.')]
 ];
 function renderHistory(){
  panelBody.replaceChildren();
  if(!s.history.length){panelBody.append(el('p','bb2-sh-muted',t('Aucune chasse terminée.','No completed hunts.')));return;}
  for(const h of [...s.history].reverse()){
   const m=byKey.get(h.key);if(!m)continue;
   const row=el('div','bb2-sh-history-row'), img=el('img','bb2-sh-history-sprite'), info=el('div','bb2-sh-history-info'), badge=el('small','bb2-sh-history-status');
   img.alt=m.name;img.src=new URL('img/shiny/'+m.key+'.png',base).href;img.addEventListener('error',()=>{img.hidden=true;});
   const status=window.bb2Profile?.getHuntShinyStatus?.(h.id)||'unverified';
   const labels={pending:t('En attente de sauvegarde','Awaiting save'),confirmed:t('Confirmé par la sauvegarde','Save verified'),rejected:t('Non confirmé par la sauvegarde','Not found in save'),unverified:t('Non vérifié','Unverified')};
   badge.dataset.status=status;badge.textContent=labels[status]||labels.unverified;
   const date=new Intl.DateTimeFormat(en?'en-GB':'fr-FR',{dateStyle:'short',timeStyle:'short'}).format(new Date(h.at));
   info.append(el('strong','',m.name),el('small','bb2-sh-muted',fmt(h.count)+' '+t('rencontres','encounters')+' · '+date),badge);
   row.append(img,info);panelBody.append(row);
  }
 }
 function showPanel(which){
  cancelCapture();panel=which;secondary.hidden=!which;searchWrap.hidden=display.hidden=settings.hidden=!!which;
  help.setAttribute('aria-expanded',String(which==='help'));history.setAttribute('aria-expanded',String(which==='history'));
  if(which==='help'){
   panelTitle.textContent=t('Comment faire ?','How to set up?');panelBody.replaceChildren();
   for(const [heading,body] of helpText){const section=el('div','bb2-sh-guide-section');section.append(el('strong','',heading),el('p','',body));panelBody.append(section);}
  }else if(which==='history'){panelTitle.textContent=t('Historique des chasses','Hunt history');renderHistory();}
  if(which)back.focus();else close.focus();
 }
 help.addEventListener('click',()=>showPanel(panel==='help'?null:'help'));
 history.addEventListener('click',()=>showPanel(panel==='history'?null:'history'));
 back.addEventListener('click',()=>showPanel(null));
 window.addEventListener('bb2-profile-progress',()=>{if(panel==='history')renderHistory();});
 // Eight pointer handles keep resize independent of the scrolling content.
 function fitSize(w,h){return {w:Math.max(Math.min(300,innerWidth-24),Math.min(w,innerWidth-24)),h:Math.max(Math.min(270,innerHeight-24),Math.min(h,innerHeight-24))};}
 function setSize(w,h,left,top){
  const size=fitSize(w,h);modal.style.width=size.w+'px';modal.style.height=size.h+'px';
  modal.style.margin='0';modal.style.inset='auto';modal.style.left=Math.max(12,Math.min(left,innerWidth-size.w-12))+'px';modal.style.top=Math.max(12,Math.min(top,innerHeight-size.h-12))+'px';
 }
 function restoreSize(){
  if(!s.size)return;
  const size=fitSize(s.size.w,s.size.h);setSize(size.w,size.h,(innerWidth-size.w)/2,(innerHeight-size.h)/2);
 }
 for(const dir of ['n','ne','e','se','s','sw','w','nw']){
  const handle=el('div','bb2-sh-resize bb2-sh-resize-'+dir);handle.setAttribute('aria-hidden','true');modal.append(handle);
  handle.addEventListener('pointerdown',e=>{
   if(e.button!==0)return;e.preventDefault();e.stopPropagation();
   const r=modal.getBoundingClientRect(), x=e.clientX,y=e.clientY;
   handle.setPointerCapture(e.pointerId);
   const move=ev=>{
    const dx=ev.clientX-x,dy=ev.clientY-y, w=r.width+(dir.includes('e')?dx:dir.includes('w')?-dx:0), h=r.height+(dir.includes('s')?dy:dir.includes('n')?-dy:0);
    const size=fitSize(w,h);setSize(size.w,size.h,dir.includes('w')?r.right-size.w:r.left,dir.includes('n')?r.bottom-size.h:r.top);
   };
   const end=()=>{handle.removeEventListener('pointermove',move);handle.removeEventListener('pointerup',end);handle.removeEventListener('pointercancel',end);const r=modal.getBoundingClientRect();s.size={w:r.width,h:r.height};save();};
   handle.addEventListener('pointermove',move);handle.addEventListener('pointerup',end);handle.addEventListener('pointercancel',end);
  });
 }
 window.addEventListener('resize',()=>{if(modal.open&&s.size)restoreSize();});
 function save(){
  try{localStorage.setItem(KEY,JSON.stringify(s));storageOK=true;}catch{storageOK=false;}
  warning.hidden=storageOK;warning.textContent=t('Stockage local indisponible : la chasse ne sera pas conservée.','Local storage unavailable: this hunt will not be saved.');
 }
 function current(){return s.target?s.counts[s.target]||0:0;}
 function renderCount(){count.textContent=fmt(current());plus.textContent='+'+s.step;minus.disabled=!s.target||current()===0;plus.disabled=!s.target;reset.disabled=!s.target||current()===0;got.disabled=!s.target;up.disabled=s.step>=999;down.disabled=s.step<=1;}
 function add(delta){if(!s.target)return;s.counts[s.target]=cap(Math.min(Number.MAX_SAFE_INTEGER,Math.max(0,current()+delta)));save();renderCount();}
 function renderTarget(){
  const m=byKey.get(s.target);monName.textContent=m?.name||t('Choisissez un Pokémon','Choose a Pokémon');
  sprite.hidden=true;placeholder.hidden=false;spriteNote.hidden=true;
  if(m){
   sprite.alt=m.name+' shiny';sprite.src=new URL('img/shiny/'+m.key+'.png',base).href;
  }else sprite.removeAttribute('src');
  renderCount();
 }
 sprite.addEventListener('load',()=>{if(s.target){sprite.hidden=false;placeholder.hidden=true;spriteNote.hidden=true;}});
 sprite.addEventListener('error',()=>{if(!s.target)return;sprite.hidden=true;placeholder.hidden=false;spriteNote.hidden=false;spriteNote.textContent=t('Sprite shiny indisponible pour cette forme.','Shiny sprite unavailable for this form.');});
 function select(m){s.target=m.key;search.value=m.name;results.hidden=true;save();renderTarget();search.blur();}
 function suggestions(){
  const q=norm(search.value), matches=q?entries.filter(m=>q.split(/\s+/).every(w=>m.terms.includes(w))).sort((a,b)=>Number(norm(b.name).startsWith(q))-Number(norm(a.name).startsWith(q))).slice(0,15):[];
  results.replaceChildren();
  if(q&&!matches.length)results.append(el('span','bb2-sh-no-results',t('Aucun Pokémon trouvé','No Pokémon found')));
  for(const m of matches){const b=btn(m.name+' · #'+m.num,'bb2-sh-result');b.addEventListener('click',()=>select(m));results.append(b);}
  results.hidden=!q;return matches;
 }
 search.addEventListener('input',suggestions);search.addEventListener('focus',()=>{if(search.value) suggestions();});
 search.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();const m=suggestions()[0];if(m)select(m);}else if(e.key==='ArrowDown'&&!results.hidden){e.preventDefault();results.querySelector('button')?.focus();}});
 results.addEventListener('keydown',e=>{if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();const next=e.key==='ArrowDown'?document.activeElement?.nextElementSibling:document.activeElement?.previousElementSibling; (next||search).focus();}});
 modal.addEventListener('click',e=>{if(!searchWrap.contains(e.target))results.hidden=true;});
 minus.addEventListener('click',()=>add(-1));plus.addEventListener('click',()=>add(s.step));
 reset.addEventListener('click',()=>{if(s.target&&confirm(t('Réinitialiser le compteur de ce Pokémon ?','Reset this Pokémon’s counter?'))){s.counts[s.target]=0;save();renderCount();}});
 function changeStep(v){s.step=Number.isFinite(v)?Math.max(1,Math.min(999,Math.trunc(v))):1;step.value=String(s.step);save();renderCount();}
 step.addEventListener('change',()=>changeStep(Number(step.value)));
 up.addEventListener('click',()=>changeStep(s.step+1));down.addEventListener('click',()=>changeStep(s.step-1));
 got.addEventListener('click',()=>{
  const m=byKey.get(s.target);if(!m)return;
  if(!confirm(t('Avez-vous réellement capturé le shiny '+m.name+' ?','Did you catch shiny '+m.name+'?')))return;
  const id=typeof crypto.randomUUID==='function'?crypto.randomUUID():Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
  const h={id,key:m.key,count:current(),at:Date.now()};
  const api=window.bb2Profile;
  if(typeof api?.declareHuntShiny!=='function'){alert(t('Le module Profil n’est pas à jour. Actualisez la page avant de valider la capture.','Profile module is outdated. Refresh the page before confirming the catch.'));return;}
  if(api.declareHuntShiny(m.key,id)!=='pending')return;
  s.history.push(h);delete s.counts[m.key];s.target=null;search.value='';results.hidden=true;cancelCapture();save();renderTarget();
 });
 function renderBinds(){
  keyBind.textContent=capture==='key'?t('Appuyez…','Press a key…'):s.key?.label||t('Définir','Bind');
  padBind.textContent=capture==='pad'?t('Appuyez…','Press a button…'):s.pad?t('Bouton ','Button ')+s.pad.button:t('Définir','Bind');
  padBind.title=s.pad?.id||'';
  keyClear.disabled=!s.key;padClear.disabled=!s.pad;
  pause.textContent=s.paused?t('▶ Reprendre les raccourcis','▶ Resume shortcuts'):t('Ⅱ Mettre les raccourcis en pause','Ⅱ Pause shortcuts');
  pause.setAttribute('aria-pressed',String(s.paused));
  hint.textContent='';hint.hidden=true;
 }
 function cancelCapture(){capture=null;renderBinds();}
 keyBind.addEventListener('click',()=>{capture=capture==='key'?null:'key';renderBinds();keyBind.blur();});
 padBind.addEventListener('click',()=>{capture=capture==='pad'?null:'pad';ready=false;renderBinds();padBind.blur();});
 keyClear.addEventListener('click',()=>{s.key=null;cancelCapture();save();});
 padClear.addEventListener('click',()=>{s.pad=null;cancelCapture();save();});
 pause.addEventListener('click',()=>{s.paused=!s.paused;cancelCapture();save();});
 const eligible=()=>modal.open&&!panel&&!document.hidden&&document.hasFocus();
 const editable=e=>e.target instanceof Element&&!!e.target.closest('input,textarea,select,[contenteditable="true"]');
 const modifierCodes=/^(Shift|Control|Alt|Meta)(Left|Right)$/;
 function sameKey(e,b){return b&&e.code===b.code&&e.ctrlKey===b.ctrl&&e.altKey===b.alt&&e.shiftKey===b.shift&&e.metaKey===b.meta;}
 function keyDown(e){
  if(!eligible())return;
  if(capture==='key'){
   if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();cancelCapture();return;}
   if(e.repeat||modifierCodes.test(e.code)||!e.code||e.code==='Unidentified')return;
   e.preventDefault();e.stopImmediatePropagation();
   // Browser-reserved combinations may not reach a website at all.
   const label=[e.ctrlKey?'Ctrl':'',e.altKey?'Alt':'',e.shiftKey?'Shift':'',e.metaKey?'Meta':'',e.code==='Space'?'Space':e.key.length===1?e.key.toUpperCase():e.key].filter(Boolean).join(' + ');
   s.key={code:e.code,label,ctrl:e.ctrlKey,alt:e.altKey,shift:e.shiftKey,meta:e.metaKey};heldKeys.add(e.code);cancelCapture();save();return;
  }
  if(capture||editable(e)||s.paused||!s.target||!sameKey(e,s.key))return;
  e.preventDefault();e.stopImmediatePropagation();
  if(e.repeat||heldKeys.has(e.code))return;
  heldKeys.add(e.code);add(s.step);
 }
 window.addEventListener('keydown',keyDown,true);
 window.addEventListener('keyup',e=>heldKeys.delete(e.code),true);
 function pads(){
  try{return typeof navigator.getGamepads==='function'?Array.from(navigator.getGamepads()).filter(Boolean):[];}catch{return [];}
 }
 function tick(){
  if(!modal.open)return;
  const connected=pads(), active=eligible();
  connection.textContent=connected.length?t('Manette détectée','Controller detected'):t('Appuyez sur une touche de la manette pour la détecter.','Press a controller button to detect it.');
  const next=new Map(), edges=[];
  for(const pad of connected){
   const key=pad.index+'|'+pad.id, now=Array.from(pad.buttons,b=>!!b.pressed||b.value>=0.65), before=prevPads.get(key);
   next.set(key,now);
   if(active&&ready&&before)now.forEach((v,i)=>{if(v&&!before[i])edges.push({id:pad.id,button:i});});
  }
  if(active&&capture==='pad'&&edges.length){
   s.pad=edges[0];cancelCapture();save();
  }else if(active&&!capture&&!s.paused&&s.target&&s.pad&&edges.some(e=>e.id===s.pad.id&&e.button===s.pad.button))add(s.step);
  prevPads=next;ready=active;frame=requestAnimationFrame(tick);
 }
 function loseFocus(){ready=false;heldKeys.clear();}
 window.addEventListener('blur',loseFocus);document.addEventListener('visibilitychange',loseFocus);
 launch.addEventListener('click',()=>{
  if(modal.open)return;search.value=byKey.get(s.target)?.name||'';results.hidden=true;renderTarget();renderBinds();
  warning.hidden=storageOK;modal.showModal();showPanel(null);restoreSize();close.focus();ready=false;prevPads.clear();heldKeys.clear();frame=requestAnimationFrame(tick);
 });
 close.addEventListener('click',()=>modal.close());
 modal.addEventListener('cancel',e=>{if(capture){e.preventDefault();cancelCapture();}});
 modal.addEventListener('close',()=>{cancelAnimationFrame(frame);frame=0;ready=false;prevPads.clear();heldKeys.clear();cancelCapture();launch.focus();});
 renderTarget();renderBinds();
 function mountLaunch(){
  const heading=document.querySelector('#pf-root .pf-heading');
  if(heading&&launch.parentNode!==heading)heading.append(launch);
 }
 mountLaunch();
 // The profile can be rebuilt after startup; retain the same event handlers and dialog.
 const mountObserver=new MutationObserver(mountLaunch);
 mountObserver.observe(root,{childList:true,subtree:true});
 return true;
}
function boot(){
 if(document.getElementById('bb2-sh-dialog'))return;
 const root=document.getElementById('pf-root');
 if(!root){console.warn('[BB2 Shiny Hunt] Profile root not found');return;}
 const observer=new MutationObserver(attempt);
 function attempt(){
  if(!root.querySelector('.pf-heading')||!document.getElementById('dexdata'))return;
  observer.disconnect();
  try{init();}catch(error){console.error('[BB2 Shiny Hunt] Initialization failed',error);}
 }
 observer.observe(root,{childList:true,subtree:true});
 attempt();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})();
