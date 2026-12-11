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
let map, frame=0, previewTimer, pins=[], lastPositions=new Map();
const geo = [
  ['Arabian Gulf',52.98,24.55,'sea'],['AL DHAFRA',53.185,23.776,'region'],
  ['Rub’ al Khali',53.36,22.81,'desert'],['Ghayathi',52.809,23.84,'town'],
  ['Madinat Zayed',53.704,23.652,'town'],['Al Ruwais',52.728,24.09,'town']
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
  $('results').innerHTML=visible.map((p,i)=>{
    const cat=categories[p.category];
    const area='<span class="area">'+icon('pin')+escape(p.area)+'</span>';
    if (i===0) return '<article class="featured" '+colorStyle(p)+'><button class="open-feature" data-place="'+p.id+'" aria-label="Explore '+escape(p.name)+'">'+placeImage(p)+'<span class="feature-tag">'+icon(p.category)+cat.singular+'</span><span class="feature-info"><strong>'+escape(p.name)+'</strong>'+area+'</span></button>'+saveButton(p)+'</article>';
    return '<article class="listing" '+colorStyle(p)+'><button class="open-list" data-place="'+p.id+'" aria-label="Explore '+escape(p.name)+'">'+placeImage(p,true)+'<span class="row-info"><span class="row-category">'+cat.singular+'</span><strong>'+escape(p.name)+'</strong>'+area+'</span></button>'+saveButton(p)+'</article>';
  }).join('');
  if (!visible.length) {
    const empty=savedView && !saved.size;
    $('results').innerHTML='<p class="no-results">'+(empty?'Save a place using its bookmark to find it here.':'No places match your search or filter.')+'<button data-empty>'+ (empty?'Explore the map':'Clear filters')+'</button></p>';
  }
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
    node.innerHTML='<span class="pin-stem"></span><span class="marker-body">'+icon(p.category)+'</span><span class="marker-label">'+escape(p.mapName||p.name)+'</span>';
    node.classList.toggle('active',p.id===selectedId);
    node.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch') showPreview(p);});
    node.addEventListener('pointerleave',scheduleHidePreview);
    node.addEventListener('focus',()=>{if(node.matches(':focus-visible')) showPreview(p);});
    node.addEventListener('blur',scheduleHidePreview);
    $('pin-layer').append(node);
    return {p,node,label:node.lastElementChild,stem:node.firstElementChild};
  });
  scheduleLayout();
}
function scheduleLayout() {
  if (!frame) frame=requestAnimationFrame(()=>{frame=0;if(map) layoutMap();});
}
function overlap(a,b,pad=0) { return a.x < b.x+b.w+pad && a.x+a.w+pad > b.x && a.y < b.y+b.h+pad && a.y+a.h+pad > b.y; }
function layoutMap() {
  const w=$('map-pane').clientWidth,h=$('map-pane').clientHeight, mobileSize=mobile.matches;
  const d=mobileSize?27:34, used=[], labels=[];
  lastPositions=new Map();
  const byPriority=[...pins].sort((a,b)=>Number(b.p.id===selectedId)-Number(a.p.id===selectedId));
  for(const {p,node,label,stem} of byPriority) {
    const loc=map.project(p.lon,p.lat);
    if (!loc || !Number.isFinite(loc.x) || !Number.isFinite(loc.y)) {node.hidden=true; continue;}
    const {x,y}=loc;
    node.hidden=x< -40||x>w+40||y< -40||y>h+40;
    if (node.hidden) continue;
    const offsets=[[0,0],[d+4,0],[-d-4,0],[0,-d-5],[0,d+5],[d+4,-d],[-d-4,-d],[2*d+8,0]];
    let pos;
    for(const [dx,dy] of offsets) {
      pos={x:x-d/2+dx,y:y-d+dy,w:d,h:d};
      if(!used.some(box=>overlap(box,pos,2))) break;
    }
    used.push(pos);
    const cx=pos.x+d/2, cy=pos.y+d, dx=x-cx,dy=y-cy;
    stem.hidden=Math.abs(dx)+Math.abs(dy)<2;
    if(!stem.hidden){stem.style.width=Math.hypot(dx,dy)+'px';stem.style.transform='rotate('+Math.atan2(dy,dx)+'rad)';}
    node.style.transform='translate('+Math.round(pos.x)+'px,'+Math.round(pos.y)+'px)';
    lastPositions.set(p.id,{x:cx,y:pos.y});
    labels.push({label,pos,selected:p.id===selectedId});
  }
  const boxes=[...used,{x:mo(13,20),y:mo(12,20),w:mo(107,117),h:34},{x:w-62,y:0,w:62,h:81},{x:w-60,y:mo(75,h-184),w:60,h:mo(116,184)}];
  function mo(small,large){return mobileSize?small:large;}
  for(const {label,pos,selected} of labels) {
    if(!label.dataset.width) label.dataset.width=String(Math.max(32,label.offsetWidth));
    const lw=Number(label.dataset.width),lh=mobileSize?18:22;
    const candidates=[
      [(d-lw)/2, d+(mobileSize?4:7)],
      [-lw-6,(d-lh)/2],
      [d+6,(d-lh)/2],
      [(d-lw)/2,-lh-6]
    ];
    let show=false;
    for(const [left,top] of candidates) {
      const b={x:pos.x+left,y:pos.y+top,w:lw,h:lh};
      if(b.x<3 || b.x+lw>w-3 || b.y<5 || b.y+lh>h-20 || boxes.some(box=>overlap(b,box,2))) continue;
      label.style.left=Math.round(left)+'px';label.style.top=Math.round(top)+'px';
      boxes.push(b);show=true;break;
    }
    label.style.visibility=(show||selected)?'visible':'hidden';
  }
  for(const {el,lon,lat,type} of geos) {
    const point=mobileSize&&type==='region'?[52.65,23.47]:mobileSize&&type==='sea'?[53.22,24.74]:[lon,lat];
    const pt=map.project(...point); if(!pt){el.hidden=true;continue;}
    el.hidden=false;
    const bw=el.offsetWidth,bh=el.offsetHeight, b={x:pt.x-bw/2,y:pt.y-bh/2,w:bw,h:bh};
    el.style.visibility=b.x<0||b.x+bw>w||b.y<4||b.y+bh>h-15||boxes.some(box=>overlap(b,box,6))?'hidden':'visible';
    el.style.transform='translate('+Math.round(b.x)+'px,'+Math.round(b.y)+'px)';
    if(type!=='town' && el.style.visibility==='visible') boxes.push(b);
  }
  const pxPerKm=1000/map.getMetersPerPixel();
  const km=[1,2,5,10,20,50,100].filter(n=>n*pxPerKm<70).pop() || 1;
  $('scale-number').textContent=km+' km'; $('scale-line').style.width=Math.max(6,km*pxPerKm)+'px';
  if(($('tilt').getAttribute('aria-pressed')==='true')!==map.isTilted()) syncTilt();
  positionPreview();
}
function showPreview(p) {
  clearTimeout(previewTimer);
  if ($('details').open || $('credits-dialog').open) return;
  previewId=p.id;
  $('preview').innerHTML=placeImage(p)+'<div class="preview-copy"><strong>'+escape(p.name)+'</strong><p>'+escape(p.summary)+'</p></div>';
  $('preview').hidden=false;positionPreview();
}
function positionPreview(){
  if(!previewId) return;
  const pos=lastPositions.get(previewId);
  if(!pos){hidePreview();return;}
  const panel=$('preview'), pane=$('map-pane'), gap=8;
  panel.style.left=Math.max(gap,Math.min(pane.clientWidth-panel.offsetWidth-gap,pos.x-panel.offsetWidth/2))+'px';
  panel.style.top=Math.max(gap,Math.min(pane.clientHeight-panel.offsetHeight-gap,pos.y-panel.offsetHeight-gap>gap?pos.y-panel.offsetHeight-gap:pos.y+40))+'px';
}
function scheduleHidePreview(){clearTimeout(previewTimer);previewTimer=setTimeout(hidePreview,150);}
function hidePreview(){clearTimeout(previewTimer);previewId=null;$('preview').hidden=true;}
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
      <p>${escape(p.detail)}</p>
      <div class="detail-actions">
        <a class="directions" target="_blank" rel="noopener noreferrer" href="${escape(route)}">${icon('direction')}Get directions</a>
        <button class="detail-save" data-save="${p.id}" aria-pressed="${saved.has(p.id)}">${icon('bookmark')}<span>${saved.has(p.id)?'Saved':'Save place'}</span></button>
      </div>
      <a class="source-link" target="_blank" rel="noopener noreferrer" href="${escape(p.source)}">${escape(p.sourceName)}${icon('external')}</a>
    </div>`;
  $('close-detail').onclick=()=>$('details').close();
  $('details').showModal();
  map.focus(p.lon,p.lat);
}
function setGuide(open){
  document.body.classList.toggle('guide-closed',!open);
  $('guide-toggle').setAttribute('aria-expanded',String(open));
  $('guide-toggle').setAttribute('aria-label',open?'Hide place guide':'Show place guide');
  $('guide-toggle').title=open?'Hide place guide':'Show place guide';
  $('mobile-guide').setAttribute('aria-expanded',String(open));
  $('mobile-guide').querySelector('span').textContent=open?'Full map':'Show places';
  $('mobile-guide').querySelector('i').innerHTML=icon(open?'fit':'list');
  if(map) map.resize();
}
function switchView(isSaved) {
  savedView=isSaved;category='all';$('search').value='';selectedId=null;
  $('explore-tab').setAttribute('aria-pressed',String(!isSaved));$('saved-tab').setAttribute('aria-pressed',String(isSaved));
  $('guide-heading').innerHTML=isSaved?'Saved <em>places</em>':'Explore <em>Al Dhafra</em>';
  $('intro-copy').textContent=isSaved?'Your bookmarked places in Al Dhafra.':'A field guide to the dunes, islands and oases of Abu Dhabi’s western region.';
  $('list-heading').textContent=isSaved?'Your places':'Places to explore';
  $('guide-scroll').scrollTop=0;setGuide(true);renderResults();map.reset();
}
function closeViewOptions(){ $('view-options').hidden=true;$('view-toggle').setAttribute('aria-expanded','false'); }
function setTilt(tilted){
  map.setTilted(tilted);syncTilt();closeViewOptions();$('view-toggle').focus();
}
function syncTilt(){
  const tilted=map.isTilted();
  $('tilt').setAttribute('aria-pressed',String(tilted));$('flat').setAttribute('aria-pressed',String(!tilted));
  $('view-toggle').querySelector('span').textContent=tilted?'3D terrain':'Top-down';
}

fillIcons();
$('filters').innerHTML=Object.entries(categories).map(([key,c])=>'<button class="filter" data-category="'+key+'" style="--category:'+c.color+'" aria-pressed="'+(key==='all')+'">'+icon(key)+c.label+'</button>').join('');
$('filters').onclick=e=>{const btn=e.target.closest('[data-category]');if(btn){category=btn.dataset.category;selectedId=null;renderResults();map.reset();}};
$('search').oninput=()=>{selectedId=null;renderResults();};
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
$('preview').onpointerenter=()=>clearTimeout(previewTimer);$('preview').onpointerleave=scheduleHidePreview;
$('preview').onclick=()=>{if(previewId)openPlace(previewId);};
$('guide-toggle').onclick=$('mobile-guide').onclick=()=>setGuide(document.body.classList.contains('guide-closed'));
$('zoom-in').onclick=()=>map.zoomBy(1.4);$('zoom-out').onclick=()=>map.zoomBy(1/1.4);
$('compass').onclick=$('reset').onclick=()=>{selectedId=null;renderPins();map.reset();syncTilt();};
$('flyover').onclick=()=>{hidePreview();map.flyover();syncTilt();};
$('view-toggle').onclick=()=>{const opening=$('view-options').hidden;$('view-options').hidden=!opening;$('view-toggle').setAttribute('aria-expanded',String(opening));};
$('tilt').onclick=()=>setTilt(true);$('flat').onclick=()=>setTilt(false);
$('credits-button').onclick=()=>{hidePreview();$('credits-dialog').showModal();};
document.querySelector('.close-credit').onclick=()=>$('credits-dialog').close();
for(const dialog of document.querySelectorAll('dialog')) {
  dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});
}
document.addEventListener('keydown',e=>{if(e.key==='Escape'){hidePreview();if(!$('view-options').hidden){closeViewOptions();$('view-toggle').focus();}}});
$('credit-copy').innerHTML='<p>Satellite imagery by <a href="https://s2maps.eu/" target="_blank" rel="noopener">EOX</a>, derived from Copernicus Sentinel-2 imagery. Elevation from Mapzen terrain tiles.</p><p><a href="./MAP-CREDITS.md" target="_blank" rel="noopener">Map sources and licenses</a></p><h3>Place photography</h3><p><a href="./CREDITS.md" target="_blank" rel="noopener">Photographers, original images and licenses</a></p>';
updateSaved();renderResults();setGuide(true);
map=createMap($('terrain'),{onChange:scheduleLayout,onInteract:hidePreview});
scheduleLayout();
document.fonts.ready.then(()=>{pins.forEach(p=>delete p.label.dataset.width);scheduleLayout();});
mobile.addEventListener('change',()=>{pins.forEach(p=>delete p.label.dataset.width);setGuide(true);scheduleLayout();});
