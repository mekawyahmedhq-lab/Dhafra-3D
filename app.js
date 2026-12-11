import { places } from './places.js';
import { createMap } from './map.js';
import { icon, fillIcons } from './icons.js';

const categories = {
  all:        { label: 'All',              singular: 'All',            color: '#525846' },
  landmarks:  { label: 'Landmarks',        singular: 'Landmark',       color: '#ab6040' },
  nature:     { label: 'Nature',           singular: 'Nature',         color: '#5e7653' },
  food:       { label: 'Food',             singular: 'Food',           color: '#ad752e' },
  stays:      { label: 'Stays',            singular: 'Stay',           color: '#66688a' },
  businesses: { label: 'Local businesses', singular: 'Local business', color: '#467e7c' }
};
const $ = id => document.getElementById(id);
const byId = new Map(places.map(p => [p.id,p]));
const escape = value => String(value).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const folded = value => value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const mobile = matchMedia('(max-width:760px)');
const storageKey = 'al-dhafra-atlas:saved-v1';
let saved = new Set();
try {
  const ids = JSON.parse(localStorage.getItem(storageKey) || '[]');
  if (Array.isArray(ids)) saved = new Set(ids.filter(id => byId.has(id)));
} catch { /* Bookmarks still work for this visit when storage is unavailable. */ }
let category='all', savedView=false, visible=[], selectedId=null, previewId=null;
let map, frame=0, previewTimer, pins=[], lastPositions=new Map(), restoreGuide=false;
const geo = [
  ['Arabian Gulf',52.98,24.55,'sea'],['AL DHAFRA',53.185,23.776,'region'],
  ['Rub’ al Khali',53.36,22.81,'desert'],['Ghayathi',52.809,23.84,'town'],
  ['Madinat Zayed',53.704,23.652,'town'],['Al Ruwais',52.728,24.09,'town'],
  ['Mirfa',53.44,24.10,'town'],['Jebel Dhanna',52.61,24.18,'town'],['Sila',51.76,24.05,'town'],['Mezaira’a',53.78,23.14,'town']
];
const geos=geo.map(([name,lon,lat,type])=>{
  const el=document.createElement('span');
  el.className='geo-label '+type; el.textContent=name; $('geo-labels').append(el);
  return {el,lon,lat,type};
});

function colorStyle(place) { return 'style="--category:'+categories[place.category].color+'"'; }
function placeImage(p, lazy=false) { return '<img '+(lazy?'loading="lazy" ':'')+'decoding="async" src="'+escape(p.photo)+'" alt="'+escape(p.photoAlt)+'">'; }
function saveButton(p) {
  return '<button class="save-button" data-save="'+p.id+'" aria-pressed="'+saved.has(p.id)+'" aria-label="Save '+escape(p.name)+'">'+icon('bookmark')+'</button>';
}
function renderResults() {
  const query=folded($('search').value.trim());
  visible=places.filter(p=>(!savedView || saved.has(p.id)) && (category==='all' || p.category===category)
    && folded([p.name,p.area,categories[p.category].label,p.summary].join(' ')).includes(query));
  $('result-count').textContent=visible.length+' '+(visible.length===1?'place':'places');
  $('filters').querySelectorAll('button').forEach(btn=>btn.setAttribute('aria-pressed',String(btn.dataset.category===category)));
  $('results').innerHTML=visible.map(p=>{
    const cat=categories[p.category];
    const area='<span class="area">'+icon('pin')+escape(p.area)+'</span>';
    return '<article class="listing" data-card="'+p.id+'" '+colorStyle(p)+'><button class="open-list" data-place="'+p.id+'" aria-label="Explore '+escape(p.name)+'">'+placeImage(p,true)+'<span class="row-info"><span class="row-category">'+cat.singular+'</span><strong>'+escape(p.name)+'</strong>'+area+'<span class="row-summary">'+escape(p.summary)+'</span></span></button>'+saveButton(p)+'</article>';
  }).join('');
  if (!visible.length) {
    const empty=savedView && !saved.size;
    $('results').innerHTML='<p class="no-results">'+(empty?'Save a place using its bookmark to find it here.':'No places match your search or filter.')+'<button data-empty>'+ (empty?'Explore the map':'Clear filters')+'</button></p>';
  }
  $('results').scrollLeft=0;
  requestAnimationFrame(updateBrowseControls);
  renderPins();
}
function renderPins() {
  hidePreview();
  $('pin-layer').replaceChildren();
  pins=visible.map(p=>{
    const node=document.createElement('button');
    node.className='marker'; node.dataset.place=p.id;
    node.setAttribute('aria-label',p.name+', '+categories[p.category].singular);
    node.style.setProperty('--category',categories[p.category].color);
    node.innerHTML='<span class="marker-body">'+icon(p.category)+'</span><span class="marker-label">'+escape(p.mapName||p.name)+'</span>';
    node.classList.toggle('active',p.id===selectedId);
    node.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch') showPreview(p);});
    node.addEventListener('pointerleave',scheduleHidePreview);
    node.addEventListener('focus',()=>{if(node.matches(':focus-visible')) showPreview(p);});
    node.addEventListener('blur',scheduleHidePreview);
    $('pin-layer').append(node);
    return {p,node};
  });
  map?.setVisiblePlaces?.(visible.map(p=>p.id));
  scheduleLayout();
}
function scheduleLayout() {
  if (!frame) frame=requestAnimationFrame(()=>{frame=0;if(map) layoutMap();});
}
function overlap(a,b,pad=0) { return a.x < b.x+b.w+pad && a.x+a.w+pad > b.x && a.y < b.y+b.h+pad && a.y+a.h+pad > b.y; }
function layoutMap() {
  const pane=$('map-pane'), w=pane.clientWidth, h=pane.clientHeight;
  const small=mobile.matches;
  const reserved=[
    {x:0,y:0,w:$('view-control').offsetWidth+20,h:55},
    {x:w-62,y:0,w:62,h:Math.min(h,small?262:285)},
    {x:0,y:h-31,w,h:31}
  ];
  // Keep labels out from under the floating guide and details panels.
  const paneBox=pane.getBoundingClientRect();
  for(const el of [$('guide'),$('details')]){
    const r=el.getBoundingClientRect();
    if(!r.width || getComputedStyle(el).position!=='absolute' || getComputedStyle(el).visibility==='hidden') continue;
    reserved.push({x:r.left-paneBox.left-6,y:r.top-paneBox.top-6,w:r.width+12,h:r.height+12});
  }
  lastPositions=new Map();
  const views=[];
  for(const {p,node} of pins) {
    const projected=map.projectLandmark?.(p.id) || map.project(p.lon,p.lat);
    if(!projected || !Number.isFinite(projected.x) || !Number.isFinite(projected.y)) {
      node.hidden=true;continue;
    }
    const {x,y}=projected;
    node.hidden=x<-15 || x>w+15 || y<0 || y>h+15;
    if(node.hidden) continue;
    const top=projected.top ?? y-14;
    const width=Math.max(8,projected.width || 16);
    reserved.push({x:x-width*.42,y:top,w:width*.84,h:Math.max(3,y-top)});
    views.push({p,node,x,y,top,width});
    lastPositions.set(p.id,{x,y:top,width});
  }
  for(const {p,node,x,y,top,width} of views) {
    node.classList.remove('compact');
    const lw=node.offsetWidth, lh=node.offsetHeight;
    const candidates=[
      [x-lw/2,y+4], [x-lw/2,top-lh-4],
      [x+width/2+3,y-lh], [x-width/2-lw-3,y-lh],
      [x-lw*.22,y+5], [x-lw*.8,top-lh-3]
    ];
    let box=candidates.map(([cx,cy])=>({x:cx,y:cy,w:lw,h:lh})).find(b=>
      b.x>=3 && b.x+b.w<w-3 && b.y>=3 && b.y+b.h<h-3 &&
      !reserved.some(other=>overlap(b,other,2)));
    if(!box){
      node.classList.add('compact');
      const size=node.offsetWidth,half=size/2;
      const smallCandidates=[[x-half,y+3],[x-half,top-size-3],[x+width/2+3,y-size],[x-width/2-size-3,y-size],[x+7,y+8],[x-size-7,y+8]];
      box=smallCandidates.map(([cx,cy])=>({x:cx,y:cy,w:size,h:size})).find(b=>b.x>2 && b.y>2 && b.x+size<w-2 && b.y+size<h-3 && !reserved.some(other=>overlap(b,other,1)));
      if(!box){node.hidden=true;continue;}
    }
    reserved.push(box);
    node.style.transform='translate('+Math.round(box.x)+'px,'+Math.round(box.y)+'px)';
    node.classList.toggle('active',p.id===selectedId);
  }
  for(const {el,lon,lat,type} of geos) {
    const point=small&&type==='region'?[52.65,23.47]:small&&type==='sea'?[53.22,24.74]:[lon,lat];
    const pt=map.project(...point);
    if(!pt){el.hidden=true;continue;}
    el.hidden=false;
    const bw=el.offsetWidth,bh=el.offsetHeight,b={x:pt.x-bw/2,y:pt.y-bh/2,w:bw,h:bh};
    const show=b.x>=0 && b.x+bw<w && b.y>4 && b.y+bh<h-15 && !reserved.some(box=>overlap(b,box,6));
    el.style.visibility=show?'visible':'hidden';
    el.style.transform='translate('+Math.round(b.x)+'px,'+Math.round(b.y)+'px)';
    if(show) reserved.push(b);
  }
  const pxPerKm=1000/map.getMetersPerPixel();
  const km=[.2,.5,1,2,5,10,20,50,100].filter(n=>n*pxPerKm<70).pop() || .2;
  $('scale-number').textContent=km<1? Math.round(km*1000)+' m':km+' km';
  $('scale-line').style.width=Math.max(6,km*pxPerKm)+'px';
  $('compass-needle').style.transform='rotate('+(-(map.getBearing?.()||0))+'deg)';
  if(($('tilt').getAttribute('aria-pressed')==='true')!==map.isTilted()) syncTilt();
  positionPreview();
}
function setHighlight(id){
  map?.setHighlight?.(id);
  for(const {p,node} of pins) node.classList.toggle('highlighted',p.id===id);
  $('results').querySelectorAll('[data-card]').forEach(card=>card.classList.toggle('highlighted',card.dataset.card===id));
}
function updateBrowseControls(){
  const row=$('results');
  $('previous-cards').disabled=row.scrollLeft<2;
  $('next-cards').disabled=row.scrollLeft+row.clientWidth>=row.scrollWidth-2;
}
function browseBy(direction){
  const row=$('results');
  row.scrollBy({left:direction*(row.querySelector('.listing')?.offsetWidth+10 || row.clientWidth),
    behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
}
function showPreview(p) {
  clearTimeout(previewTimer);
  if ($('details').open || $('credits-dialog').open) return;
  if(!p || !visible.some(item=>item.id===p.id)) return;
  setHighlight(p.id);
  if(previewId===p.id && !$('preview').hidden) return;
  previewId=p.id;
  $('preview').innerHTML=placeImage(p)+'<div class="preview-copy"><strong>'+escape(p.name)+'</strong><p>'+escape(p.summary)+'</p></div>';
  $('preview').hidden=false;positionPreview();
}
function positionPreview(){
  if(!previewId) return;
  const pos=lastPositions.get(previewId);
  if(!pos){hidePreview();return;}
  const panel=$('preview'), pane=$('map-pane'), gap=8;
  const right=pos.x+pos.width/2+12,left=pos.x-pos.width/2-panel.offsetWidth-12;
  const x=right+panel.offsetWidth+gap<pane.clientWidth?right:left;
  panel.style.left=Math.max(gap,Math.min(pane.clientWidth-panel.offsetWidth-gap,x))+'px';
  panel.style.top=Math.max(gap,Math.min(pane.clientHeight-panel.offsetHeight-gap,pos.y-12))+'px';
}
function scheduleHidePreview(){clearTimeout(previewTimer);previewTimer=setTimeout(hidePreview,150);}
function hidePreview(){clearTimeout(previewTimer);previewId=null;$('preview').hidden=true;setHighlight(selectedId);}
function updateSaved(){
  const n=saved.size;$('saved-count').textContent=n;$('saved-count').hidden=!n;
  $('saved-tab').setAttribute('aria-label','Saved places, '+n+' saved');
}
function toggleSave(id) {
  if(saved.has(id)) saved.delete(id);else saved.add(id);
  try{localStorage.setItem(storageKey,JSON.stringify([...saved]));}catch{}
  updateSaved();
  if(savedView){renderResults();}else {
    const btn=$('results').querySelector('[data-save="'+id+'"]');
    if(btn) btn.setAttribute('aria-pressed',String(saved.has(id)));
  }
  const inDetail=$('detail-content').querySelector('[data-save]');
  if(inDetail && inDetail.dataset.save===id) {
    inDetail.setAttribute('aria-pressed',String(saved.has(id)));
    inDetail.querySelector('span').textContent=saved.has(id)?'Saved':'Save place';
  }
}
function nextStop(p){
  const list=visible.some(v=>v.id===p.id)?visible:places, i=list.findIndex(v=>v.id===p.id);
  if(list.length<2) return '';
  const next=list[(i+1)%list.length];
  return '<button class="next-stop" data-place="'+next.id+'"><span>Stop '+(i+1)+' of '+list.length+'</span><b>Next: '+escape(next.name)+'</b>'+icon('chevronRight')+'</button>';
}
function openPlace(id){
  const p=byId.get(id);if(!p)return;
  selectedId=id;hidePreview();closeViewOptions();
  pins.forEach(item=>item.node.classList.toggle('active',item.p.id===id));
  const route=p.directions || 'https://www.google.com/maps/dir/?api=1&destination='+encodeURIComponent(p.lat+','+p.lon);
  const photoCaption=(p.photoCaption ? escape(p.photoCaption)+' · ' : '')+escape(p.photoCredit);
  $('detail-content').innerHTML=`
    <div class="detail-photo">
      ${placeImage(p)}
      <button class="round-icon" id="close-detail" aria-label="Close details">${icon('close')}</button>
      <a class="photo-by" href="${escape(p.photoSource)}" target="_blank" rel="noopener noreferrer">${photoCaption}</a>
    </div>
    <div class="detail-body" ${colorStyle(p)}>
      <span class="detail-category">${categories[p.category].singular}</span>
      <h2 id="detail-title">${escape(p.name)}</h2>
      <p class="area">${icon('pin')}${escape(p.area)}</p>
      <p class="lead">${escape(p.summary)}</p>
      <p>${escape(p.detail)}</p>
      <div class="detail-actions">
        <a class="directions" target="_blank" rel="noopener noreferrer" href="${escape(route)}">${icon('direction')}Get directions</a>
        <button class="detail-save" data-save="${p.id}" aria-pressed="${saved.has(p.id)}">${icon('bookmark')}<span>${saved.has(p.id)?'Saved':'Save place'}</span></button>
      </div>
      <a class="source-link" target="_blank" rel="noopener noreferrer" href="${escape(p.source)}">${escape(p.sourceName)}${icon('external')}</a>
      ${nextStop(p)}
    </div>`;
  $('close-detail').onclick=()=>$('details').close();
  if(!$('details').open){
    restoreGuide=mobile.matches && !document.body.classList.contains('guide-closed');
    if(restoreGuide) setGuide(false);
    $('details').show();
  }
  document.body.classList.add('detail-open');
  setHighlight(id);
  map.focus(p.lon,p.lat);
}
function setGuide(open){
  document.body.classList.toggle('guide-closed',!open);
  $('guide-toggle').setAttribute('aria-expanded',String(open));
  $('guide-toggle').setAttribute('aria-label',open?'Hide place guide':'Show place guide');
  $('guide-toggle').title=open?'Hide place guide':'Show place guide';
  $('guide-toggle').querySelector('span').textContent=open?'Full map':'Show places';
  $('guide-toggle').querySelector('i').innerHTML=icon(open?'fit':'list');
  $('mobile-guide').setAttribute('aria-expanded',String(open));
  $('mobile-guide').setAttribute('aria-label',open?'Full map':'Show places');
  $('mobile-guide').querySelector('span').textContent=open?'Full map':'Show places';
  $('mobile-guide').querySelector('i').innerHTML=icon(open?'fit':'list');
  if(map) map.resize();
}
function switchView(isSaved) {
  closeDetails();
  savedView=isSaved;category='all';$('search').value='';selectedId=null;
  $('explore-tab').setAttribute('aria-pressed',String(!isSaved));$('saved-tab').setAttribute('aria-pressed',String(isSaved));
  $('guide-heading').textContent=isSaved?'Saved places':'Explore Al Dhafra';
  setGuide(true);renderResults();map.reset();
}
function closeDetails(){if($('details').open) $('details').close();}
function closeViewOptions(){ $('view-options').hidden=true;$('view-toggle').setAttribute('aria-expanded','false'); }
function setTilt(tilted){
  map.setTilted(tilted);syncTilt();closeViewOptions();$('view-toggle').focus();
}
function syncTilt(){
  const tilted=map.isTilted();
  $('tilt').setAttribute('aria-pressed',String(tilted));$('flat').setAttribute('aria-pressed',String(!tilted));
  $('view-toggle').querySelector('span').textContent=tilted?'3D landscape':'Overhead view';
}

fillIcons();
$('filters').innerHTML=Object.entries(categories).map(([key,c])=>'<button class="filter" data-category="'+key+'" style="--category:'+c.color+'" aria-pressed="'+(key==='all')+'">'+icon(key)+c.label+'</button>').join('');
$('filters').onclick=e=>{const btn=e.target.closest('[data-category]');if(btn){closeDetails();category=btn.dataset.category;selectedId=null;renderResults();map.reset();}};
$('search').oninput=()=>{closeDetails();selectedId=null;renderResults();};
$('results').addEventListener('scroll',updateBrowseControls,{passive:true});
new ResizeObserver(updateBrowseControls).observe($('results'));
$('previous-cards').onclick=()=>browseBy(-1);
$('next-cards').onclick=()=>browseBy(1);
for(const event of ['pointerover','focusin']) $('results').addEventListener(event,e=>{
  if($('details').open || e.pointerType==='touch') return;
  const card=e.target.closest('[data-card]');
  if(card) showPreview(byId.get(card.dataset.card));
});
for(const event of ['pointerleave','focusout']) $('results').addEventListener(event,scheduleHidePreview);
$('explore-tab').onclick=()=>switchView(false);$('saved-tab').onclick=()=>switchView(true);
document.addEventListener('click',e=>{
  if(!e.target.closest('#view-control')) closeViewOptions();
  const save=e.target.closest('[data-save]'), place=e.target.closest('[data-place]');
  if(save) toggleSave(save.dataset.save);
  else if(place) openPlace(place.dataset.place);
  else if(e.target.closest('[data-empty]')){
    if(savedView&&!saved.size) switchView(false);else {category='all';$('search').value='';renderResults();}
  }
});
$('guide-toggle').onclick=$('mobile-guide').onclick=()=>setGuide(document.body.classList.contains('guide-closed'));
$('zoom-in').onclick=()=>map.zoomBy(1.4);$('zoom-out').onclick=()=>map.zoomBy(1/1.4);
$('rotate-left').onclick=()=>map.rotateBy(-25);$('rotate-right').onclick=()=>map.rotateBy(25);
$('compass').onclick=$('reset').onclick=()=>{closeDetails();selectedId=null;renderPins();map.reset();syncTilt();};
const story=[
  ['The Arabian Gulf coast','Islands, wildlife reserves and turquoise shallows'],
  ['Al Dhafra','The largest region of Abu Dhabi'],
  ['Rub’ al Khali','The great dunes of the Empty Quarter'],
  ['Liwa Oasis','Date palms on the edge of the sands']
];
let storyTimers=[];
function endCinematic(){storyTimers.forEach(clearTimeout);storyTimers=[];document.body.classList.remove('cinematic');$('caption').classList.remove('show');}
function playFlyover(){
  closeDetails();selectedId=null;hidePreview();endCinematic();map.flyover();syncTilt();
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  document.body.classList.add('cinematic');
  story.forEach(([title,line],i)=>storyTimers.push(setTimeout(()=>{
    $('caption').classList.remove('show');
    storyTimers.push(setTimeout(()=>{$('caption').innerHTML='<strong>'+title+'</strong><span>'+line+'</span>';$('caption').classList.add('show');},180));
  },i*2350)));
  storyTimers.push(setTimeout(endCinematic,9800));
}
$('flyover').onclick=playFlyover;
function closeWelcome(){const el=$('loader');if(!el)return;el.classList.add('done');setTimeout(()=>el.remove(),700);}
$('start-tour').onclick=()=>{closeWelcome();playFlyover();};
$('skip-tour').onclick=closeWelcome;
document.addEventListener('pointerdown',e=>{if(!e.target.closest('#flyover'))endCinematic();});
$('golden').onclick=()=>{const on=$('golden').getAttribute('aria-pressed')!=='true';$('golden').setAttribute('aria-pressed',String(on));document.body.classList.toggle('golden-hour',on);map.setGoldenHour(on);};
$('view-toggle').onclick=()=>{const opening=$('view-options').hidden;$('view-options').hidden=!opening;$('view-toggle').setAttribute('aria-expanded',String(opening));};
$('tilt').onclick=()=>setTilt(true);$('flat').onclick=()=>setTilt(false);
$('credits-button').onclick=()=>{hidePreview();$('credits-dialog').showModal();};
document.querySelector('.close-credit').onclick=()=>$('credits-dialog').close();
for(const dialog of [$('credits-dialog')]) {
  dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});
}
$('details').addEventListener('close',()=>{
  document.body.classList.remove('detail-open');
  selectedId=null;setHighlight(null);
  if(restoreGuide){restoreGuide=false;setGuide(true);}
  scheduleLayout();
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){
  hidePreview();endCinematic();if($('loader')?.classList.contains('ready'))closeWelcome();
  if(!$('credits-dialog').open) closeDetails();
  if(!$('view-options').hidden){closeViewOptions();$('view-toggle').focus();}
}});
$('credit-copy').innerHTML='<p>The dunes, palms and buildings are illustrated in 3D. Landmarks are enlarged to make them visible at the scale of the region. Place details include photographs and directions to the actual locations.</p><p><a href="./MAP-CREDITS.md" target="_blank" rel="noopener">Geographic sources and licenses</a></p><h3>Place photography</h3><p><a href="./CREDITS.md" target="_blank" rel="noopener">Photographers, original images and licenses</a></p>';
updateSaved();renderResults();setGuide(true);
map=createMap($('terrain'),{
  onChange:scheduleLayout,onInteract:()=>{hidePreview();endCinematic();},
  onReady:intro=>{if(!intro){closeWelcome();return;}$('loader').classList.add('ready');$('start-tour').focus({preventScroll:true});},
  onHover:id=>{if(id) showPreview(byId.get(id));else scheduleHidePreview();},
  onPick:openPlace
});
map.setVisiblePlaces?.(visible.map(p=>p.id));
scheduleLayout();
document.fonts.ready.then(scheduleLayout);
mobile.addEventListener('change',()=>{setGuide(true);scheduleLayout();});
