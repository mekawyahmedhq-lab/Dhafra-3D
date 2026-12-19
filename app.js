import { places, fromAbuDhabi } from './places.js?v=8';
import { createMap } from './map.js?v=8';
import { icon, fillIcons } from './icons.js?v=8';
import { arabicPlaces, arabicLabels } from './arabic.js?v=8';
import { routes, harvest, validIds, parseTrip, matches, distance } from './trip.js?v=8';
import { challenges } from './passport.js?v=8';

const categories = {
  all:        { label: 'All',              singular: 'All',            color: '#525846' },
  landmarks:  { label: 'Landmarks',        singular: 'Landmark',       color: '#bb552e' },
  nature:     { label: 'Nature',           singular: 'Nature',         color: '#39805a' },
  food:       { label: 'Food',             singular: 'Food',           color: '#b5741f' },
  stays:      { label: 'Stays',            singular: 'Stay',           color: '#7461a4' },
  businesses: { label: 'Local businesses', singular: 'Local business', color: '#177b85' }
};
const $ = id => document.getElementById(id);

const labels = {
  'Festival trail':'مسار المهرجان', 'Visit Liwa Dates online':'موقع تمور ليوا',
  'Keep this shop handy':'احتفظ ببيانات المتجر', 'Save shop':'احفظ المتجر', 'Shop saved':'تم حفظ المتجر',
  'Find it again in Saved, even after the festival.':'ستجد المتجر ضمن المحفوظات حتى بعد انتهاء المهرجان.',
  'See the festival trail':'استكشف مسار المهرجان',
  'Explore this route':'استكشف المسار', 'Route demo':'عرض المسار',
  'Moreeb Dune is the starting point. Where will you go after the race?':'البداية من تل مرعب. إلى أين ستذهب بعد السباق؟',
  'Follow the palms. Read about the oasis and answer a question to earn a stamp.':'اتبع النخيل. اقرأ عن الواحة وأجب عن سؤال لتحصل على ختم.',
  'Save the local shop. Its link stays in your guide when you go home.':'احفظ المتجر المحلي ليبقى رابطه في دليلك بعد العودة إلى المنزل.',
  ...arabicLabels, 'My trip':'رحلتي', Passport:'جواز السفر', 'Guided tour':'جولة إرشادية',
  'Search places or areas':'ابحث عن وجهة أو منطقة', Filters:'تصفية', 'Sort places':'ترتيب الوجهات',
  Featured:'مختارات', Name:'الاسم', 'From Abu Dhabi':'من أبوظبي', 'Skip intro':'تخطّي المقدمة',
  Close:'إغلاق', 'Copy link':'نسخ الرابط', 'All places':'كل الوجهات', 'Featured route':'مسار مختار',
  'Previous route':'المسار السابق','Next route':'المسار التالي', 'View route':'عرض المسار',
  'Shared trip':'رحلة مشتركة','Add to trip':'أضف إلى رحلتي', 'Remove from trip':'إزالة من رحلتي',
  'Added to trip':'أُضيفت إلى رحلتك', 'Removed from trip':'أُزيلت من رحلتك',
  'Add new stops':'أضف المحطات الجديدة', 'View my trip':'عرض رحلتي','Add a stop':'أضف محطة',
  'Choose places to build your trip, or start with a featured route.':'اختر وجهاتك لتخطيط رحلة أو ابدأ بأحد المسارات المختارة.',
  'Play route':'جولة جوية', 'Share trip':'شارك الرحلة', 'Move up':'نقل للأعلى', 'Move down':'نقل للأسفل',
  'Straight-line distance between stops.':'المسافة بخط مستقيم بين المحطات.',
  'Island stops need a separate boat or ferry crossing. Check the operator’s page before you travel.':'يتطلّب الوصول إلى الجزر عبوراً بالقارب أو العبّارة. تحقّق من التفاصيل مع المشغّل قبل السفر.',
  'Back':'رجوع', 'Previous':'السابق', 'Pause tour':'إيقاف الجولة مؤقتاً', 'Resume tour':'متابعة الجولة',
  'Earn a stamp':'احصل على ختم', 'Stamp earned':'حصلت على الختم', 'Try again':'حاول مرة أخرى',
  'Answer a question at each place to collect all nine digital stamps.':'أجب عن سؤال في كل وجهة لتجمع الأختام الرقمية التسعة.',
  'You collected all nine stamps!':'جمعت الأختام التسعة كلها!', 'View passport':'عرض جواز السفر',
  'Trip link is invalid':'رابط الرحلة غير صالح', 'Changes saved for this session only':'ستبقى تغييراتك خلال هذه الجلسة فقط',
  'Atlas available offline. External links need internet.':'الخريطة متاحة دون اتصال. تحتاج الروابط الخارجية إلى الإنترنت.',
  'Explore more':'استكشف المزيد', 'Search results':'نتائج البحث', 'Tour complete':'اكتملت الجولة',
  'Straight line':'بخط مستقيم', 'Trip copied':'نُسخت الرحلة', 'Place copied':'نُسخت الوجهة',
  'Copy details':'نسخ التفاصيل', 'Directions to jetty':'الاتجاهات إلى المرسى',
};
const byId = new Map(places.map(p => [p.id,p]));
const storage = 'al-dhafra-atlas:';
function read(key) {
  try { return JSON.parse(localStorage.getItem(storage+key)); } catch { return null; }
}
function save(key,value) {
  try { localStorage.setItem(storage+key,JSON.stringify(value)); }
  catch { toast(t('Changes saved for this session only')); }
}
const saved = new Set(validIds(read('saved-v1')));
const stamps = new Set(validIds(read('stamps-v1')));
let trip = validIds(read('trip-v1'));
let lang = read('language')==='ar' ? 'ar' : 'en';
const t = text => lang==='ar' ? labels[text] || text : text;
const place = id => lang==='ar' ? {...byId.get(id),...arabicPlaces[id]} : byId.get(id);
const catName = p => lang==='ar' && p.category==='food' ? 'مطعم' : t(categories[p.category].singular);
const mobile = matchMedia('(max-width:760px) and (orientation:portrait)');
const portable = location.protocol==='file:';
const reduced = matchMedia('(prefers-reduced-motion:reduce)');
let view='explore', category='all', routeIndex=0, shared=[], visible=[], selectedId=null, previewId=null;
let map, frame=0, previewTimer, pins=[], lastPositions=new Map(), toastTimer, wind, offline=false;
let touring=false, tourTimer, storyTimers=[], timeOfDay='day';
const routeView = () => view==='route' || view==='trip';
const stopCount = n => lang==='ar' ? (n===1?'محطة واحدة':n===2?'محطتان':`${n} محطات`) : `${n} ${n===1?'stop':'stops'}`;
const km = n => `${n} ${t('km')}`;
const ids = () => visible.map(p=>p.id);
const image = p => `<img decoding="async" src="${p.photo}" alt="${p.photoAlt}">`;
const external = 'target="_blank" rel="noopener noreferrer"';
const categoryStyle = p => `style="--category:${categories[p.category].color}"`;
const area = p => `<span class="area">${icon('pin')}${p.area}</span>`;
const directions = p => p.directions || 'https://www.google.com/maps/dir/?api=1&destination='+encodeURIComponent(p.lat+','+p.lon);
const round = (name,label,attrs) => `<button class="round" aria-label="${label}" title="${label}" ${attrs}>${icon(name)}</button>`;
const bookmark = p => round('bookmark',`${t('Save')} ${p.name}`,`data-save="${p.id}" aria-pressed="${saved.has(p.id)}"`);
const newTripStops = () => shared.filter(id=>!trip.includes(id));

function translate() {
  document.documentElement.lang = lang;
  document.documentElement.dir = lang==='ar'?'rtl':'ltr';
  document.title=t('Al Dhafra 3D — The western region of Abu Dhabi');
  const toggle=$('language').querySelector('span');
  toggle.lang=lang==='ar'?'en':'ar';
  toggle.textContent=lang==='ar'?'English':'العربية';
  for (const el of document.querySelectorAll('[data-text]')) el.textContent=t(el.dataset.text);
  for (const el of document.querySelectorAll('[aria-label]:not([data-place]):not([data-save])')) {
    if(!labels[el.ariaLabel] && !el.dataset.label) continue;
    el.dataset.label ||= el.ariaLabel;
    el.ariaLabel=t(el.dataset.label);
    if(el.closest('#map-pane') && el.matches('button')) el.title=el.ariaLabel;
  }
  $('search').placeholder=t('Search places or areas');
  $('filters').innerHTML=Object.entries(categories).map(([key,c])=>
    `<button data-category="${key}" style="--category:${c.color}">${icon(key)}${t(c.label)}${icon('check')}</button>`).join('');
  for (const {el,name} of geos) el.textContent=t(name);
  $('offline').textContent=offline?t('Atlas available offline. External links need internet.'):'';
}

function featured() {
  const r=routes[routeIndex];
  return `<div class="poster">
    <button id="route-preview" data-route="${routeIndex}">
      <img src="assets/${r.art}.svg" alt="">
      <span class="kicker">${icon('route')} ${t(r===harvest?'Festival trail':'Featured route')}</span>
      <strong>${r[lang]}</strong><span>${stopCount(r.stops.length)}</span>
      <b>${t('View route')} ${icon('arrow')}</b>
    </button>
    <div class="poster-controls">
      ${round('chevronLeft',t('Previous route'),'data-step="-1"')}
      ${round('chevronRight',t('Next route'),'data-step="1"')}
    </div>
  </div>`;
}

function listing(p) {
  const far=fromAbuDhabi(p.lat,p.lon);
  return `<article class="listing" data-card="${p.id}" ${categoryStyle(p)}>
    <button class="open-list" data-place="${p.id}" aria-label="${t('Explore')} ${p.name}">
      ${image(p)}
      <span class="info"><span class="kicker">${icon(p.category)}${catName(p)}</span>
        <strong>${p.name}</strong>${area(p)}
        ${$('sort').value==='near'?`<small>≈ ${km(far.km)} ${t(far.direction)} ${t('of Abu Dhabi city')}</small>`:''}
      </span>
    </button>${bookmark(p)}
  </article>`;
}

function passport() {
  const done=stamps.size===places.length;
  return `<div class="progress"><b>${stamps.size} / ${places.length}</b>
    <progress value="${stamps.size}" max="${places.length}" aria-label="${t('Passport')}"></progress>
    <p>${t(done?'You collected all nine stamps!':'Answer a question at each place to collect all nine digital stamps.')}</p></div>
    <div class="stamps">${visible.map(p=>`<button class="stamp ${stamps.has(p.id)?'earned':''}" data-place="${p.id}" data-card="${p.id}" ${categoryStyle(p)}>
      <span>${icon(p.category)}${stamps.has(p.id)?icon('check'):''}</span>${p.name}
      <small>${t(stamps.has(p.id)?'Stamp earned':'Earn a stamp')}</small>
    </button>`).join('')}</div>`;
}

const isHarvest = () => ids().join()===harvest.stops.join();
function itinerary() {
  const preview=view==='route';
  if(!visible.length) return `<div class="empty">${icon('route')}<p>${t('Choose places to build your trip, or start with a featured route.')}</p>
    <button class="primary" data-view="explore">${icon('explore')}${t('Explore the map')}</button></div>${featured()}`;
  const island=visible.some(p=>p.id==='sir-bani-yas'||p.id==='delma-museum');
  return `<div class="itinerary">
    ${isHarvest()?'<p class="route-intro">'+harvest.intro[lang]+'</p>':''}
    <h2>${stopCount(visible.length)}${visible.length>1?' · '+km(distance(visible)):''}</h2>
    ${visible.length>1?`<p>${t('Straight-line distance between stops.')}</p>`:''}
    <div class="buttons">
      <button class="primary" id="play-route">${icon('play')}${t('Play route')}</button>
      <button id="share-trip" class="secondary">${icon('share')}${t('Share trip')}</button>
    </div>
    ${island?`<p class="note">${t('Island stops need a separate boat or ferry crossing. Check the operator’s page before you travel.')}</p>`:''}
    <ol>${visible.map((p,i)=>`<li data-card="${p.id}">
      <button data-place="${p.id}"><b>${i+1}</b>${image(p)}<span>${p.name}${area(p)}</span></button>
      ${preview?'':`<div class="reorder">
        ${round('up',`${t('Move up')} · ${p.name}`,`data-move="-1" ${i===0?'disabled':''}`)}
        ${round('chevronDown',`${t('Move down')} · ${p.name}`,`data-move="1" ${i===visible.length-1?'disabled':''}`)}
      </div>${round('close',`${t('Remove from trip')} · ${p.name}`,`data-trip="${p.id}"`)}`}
    </li>`).join('')}</ol>
    ${preview?`<button id="import" class="primary">${icon(newTripStops().length?'plus':'route')}${t(newTripStops().length?(trip.length?'Add new stops':'Add to trip'):'View my trip')}</button>`:''}
    <button data-view="explore" class="secondary">${icon('plus')}${t(preview?'Explore more':'Add a stop')}</button>
  </div>`;
}

function updateNav() {
  for(const btn of document.querySelectorAll('nav button')) btn.ariaPressed=String(btn.dataset.view===(view==='route'?'explore':view));
  for(const [id,n] of [['saved-count',saved.size],['trip-count',trip.length]]) {
    $(id).hidden=!n;
    $(id).textContent=n;
  }
}

function renderResults() {
  const query=$('search').value.trim(), browse=view==='explore'||view==='saved';
  const filtered=category!=='all'||!!query;
  if(routeView()) visible=(view==='route'?shared:trip).map(place);
  else {
    visible=places.filter(p=>{
      if(!browse) return true;
      if(view==='saved'&&!saved.has(p.id) || category!=='all'&&p.category!==category) return false;
      const ar=arabicPlaces[p.id], label=categories[p.category].label;
      return matches([p.name,p.area,p.summary,p.detail,label,ar.name,ar.area,ar.summary,ar.detail,labels[label]].join(' '),query);
    }).map(p=>place(p.id));
    if(browse && $('sort').value==='az') visible.sort((a,b)=>a.name.localeCompare(b.name,lang));
    if(browse && $('sort').value==='near') visible.sort((a,b)=>fromAbuDhabi(a.lat,a.lon).km-fromAbuDhabi(b.lat,b.lon).km);
  }
  updateNav();
  $('finder').hidden=!browse;
  $('filter').classList.toggle('active',category!=='all');
  for (const b of $('filters').children) b.ariaPressed=String(b.dataset.category===category);
  $('featured').hidden=view!=='explore'||filtered;
  $('featured').innerHTML=$('featured').hidden?'':featured();
  const route=routes.find(r=>r.stops.join()===shared.join());
  const titles={explore:t(query?'Search results':category==='all'?'All places':categories[category].label),
    saved:t('Saved places'),trip:t('My trip'),route:route?.[lang]||t('Shared trip'),passport:t('Passport')};
  $('title').innerHTML=(view==='route'?round('chevronLeft',t('Back'),'data-view="explore"'):'')+titles[view];
  $('result-count').hidden=!browse;
  $('result-count').textContent=visible.length;
  $('sorter').hidden=!browse||visible.length<2;
  const empty=view==='saved'&&!saved.size;
  $('results').innerHTML=routeView()?itinerary():view==='passport'?passport():visible.length?visible.map(listing).join(''):
    `<div class="empty">${icon(empty?'bookmark':'search')}<p>${t(empty?'Save a place using its bookmark to find it here.':'No places match your search or filter.')}</p>
    <button class="secondary" data-view="${empty?'explore':view}">${t(empty?'Explore the map':'Clear filters')}</button></div>`;
  renderPins();
}

const geo = [
  ['Arabian Gulf',52.98,24.55,'sea'],['AL DHAFRA',52.96,23.61,'region'],
  ['Rub’ al Khali',53.36,22.81,'desert'],['Ghayathi',52.809,23.84,'town'],
  ['Madinat Zayed',53.704,23.652,'town'],['Al Ruwais',52.728,24.09,'town'],
  ['Mirfa',53.44,24.10,'town'],['Jebel Dhanna',52.61,24.18,'town'],['Sila',51.76,24.05,'town'],['Mezaira’a',53.78,23.14,'town']
];
const geos=geo.map(([name,lon,lat,type])=>{
  const el=document.createElement('span');
  el.className='geo-label '+type; el.textContent=name; $('geo-labels').append(el);
  return {el,name,lon,lat,type};
});

function renderPins() {
  hidePreview();
  $('pin-layer').replaceChildren();
  pins=visible.map((p,i)=>{
    const node=document.createElement('button');
    node.className='marker'+(routeView()?' numbered':''); node.dataset.place=p.id;
    node.setAttribute('aria-label',p.name+', '+catName(p));
    node.style.setProperty('--category',categories[p.category].color);
    node.innerHTML='<span class="marker-body">'+(routeView()?i+1:icon(p.category))+'</span><span class="marker-label">'+p.name+'</span>';
    node.classList.toggle('active',p.id===selectedId);
    node.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch') showPreview(p);});
    // On touch screens a pin hands its finger to the map, so dragging or pinching from a pin still moves the map; a tap still opens the place.
    node.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'&&map?.grab){e.preventDefault();map.grab(e,p.id);}});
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
  const reserved=[];
  const parent=pane.getBoundingClientRect();
  for (const control of pane.querySelectorAll('#view-control,.time,#compass,.map-tools,#map-footer')) {
    const rect=control.getBoundingClientRect();
    reserved.push({x:rect.left-parent.left-3,y:rect.top-parent.top-3,w:rect.width+6,h:rect.height+6});
  }
  if(routeView() && visible.length>1) {
    const points=ids().map(id=>map.projectLandmark(id)).filter(Boolean)
      .map(p=>[p.x,p.y-(p.height||0)*.24].join(',')).join(' ');
    for(const line of $('path').children) line.setAttribute('points',points);
  }
  $('path').toggleAttribute('hidden',!routeView()||visible.length<2);
  lastPositions=new Map();
  const views=[];
  for(const {p,node} of pins) {
    const projected=map.projectLandmark?.(p.id) || map.project(p.lon,p.lat);
    if(!projected || !Number.isFinite(projected.x) || !Number.isFinite(projected.y)) {
      node.hidden=true;continue;
    }
    const {x,y}=projected;
    node.hidden=projected.w<=0 || x<-15 || x>w+15 || y<0 || y>h+15;
    if(node.hidden) continue;
    const top=projected.top ?? y-14;
    const width=Math.max(8,projected.width || 16);
    reserved.push({x:x-width*.42,y:top,w:width*.84,h:Math.max(3,y-top)});
    views.push({p,node,x,y,top,width});
    lastPositions.set(p.id,{x,y:top,width});
  }
  if(selectedId) views.sort((a,b)=>Number(b.p.id===selectedId)-Number(a.p.id===selectedId));
  for(const {p,node,x,y,top,width} of views) {
    if(!node.fullWidth || node.small!==small) {
      node.classList.remove('compact');
      node.fullWidth=node.offsetWidth;
      node.fullHeight=node.offsetHeight;
      node.small=small;
    }
    const lw=node.fullWidth, lh=node.fullHeight;
    const candidates=[
      [x-lw/2,y+4], [x-lw/2,top-lh-4],
      [x+width/2+3,y-lh], [x-width/2-lw-3,y-lh],
      [x-lw*.22,y+5], [x-lw*.8,top-lh-3], [x+width*.4,top-lh], [x-width*.4-lw,top-lh],
      [Math.max(10,x-lw*.85),y+5], [Math.min(w-lw-10,x-lw*.15),y+5],
      [x+width*.43+4,top+3], [x-width*.43-lw-4,top+3]
    ];
    const crowded=w<400 && h<340 && views.length>5;
    let box=(!crowded || selectedId===p.id) && candidates.map(([cx,cy])=>({x:cx,y:cy,w:lw,h:lh})).find(b=>
      b.x>=3 && b.x+b.w<w-3 && b.y>=3 && b.y+b.h<h-3 &&
      !reserved.some(other=>overlap(b,other,2)));
    node.classList.toggle("compact",!box);
    if(!box){
      const size=lh, half=size/2;
      const smallCandidates=[[x-half,y+3],[x-half,top-size-3],[x+width/2+3,y-size],[x-width/2-size-3,y-size],[x+7,y+8],[x-size-7,y+8],[x+width/2+2,top],[x-width/2-size-2,top]];
      box=smallCandidates.map(([cx,cy])=>({x:cx,y:cy,w:size,h:size})).find(b=>b.x>2 && b.y>2 && b.x+size<w-2 && b.y+size<h-3 && !reserved.some(other=>overlap(b,other,1)));
      if(!box){node.hidden=true;continue;}
    }
    node.hidden=false;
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
  $('scale-number').textContent=km<1? Math.round(km*1000)+' '+t('m'):km+' '+t('km');
  $('scale-line').style.width=Math.max(6,km*pxPerKm)+'px';
  $('compass-needle').style.transform='rotate('+(-(map.getBearing?.()||0))+'deg)';
  syncTilt();
  positionPreview();
}
function setHighlight(id){
  map?.setHighlight?.(id);
  for(const {p,node} of pins) node.classList.toggle('highlighted',p.id===id);
  $('results').querySelectorAll('[data-card]').forEach(card=>card.classList.toggle('highlighted',card.dataset.card===id));
}
function showPreview(p) {
  clearTimeout(previewTimer);
  if (selectedId || storyTimers.length || document.querySelector('dialog[open]')) return;
  if(!p || !visible.some(item=>item.id===p.id)) return;
  setHighlight(p.id);
  if(previewId===p.id && !$('preview').hidden) return;
  previewId=p.id;
  $('preview').innerHTML=image(p)+'<div class="preview-copy"><strong>'+p.name+'</strong><p>'+p.summary+'</p></div>';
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
function toast(text){
  $('toast').textContent=text;$('toast').classList.add('show');
  clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('show'),2200);
}


function quiz(p) {
  if(stamps.has(p.id)) return `<button class="earned-link" data-view="passport">${icon('passport')}${t('Stamp earned')} · ${t('View passport')}${icon('arrow')}</button>`;
  const [question,...answers]=challenges[p.id][lang];
  return `<span class="kicker">${icon('passport')}${t('Earn a stamp')}</span>
    <h3>${question}</h3><div>${answers.map((a,i)=>`<button data-answer="${i+1}">${a}</button>`).join('')}</div>
    <span role="status" id="feedback"></span>`;
}

function tourBar(p) {
  const i=visible.findIndex(v=>v.id===p.id);
  if(visible.length<2 || i<0) return '';
  const next=visible[(i+1)%visible.length], previous=visible[(i+visible.length-1)%visible.length];
  return `<div class="tour-row">
    ${round('chevronLeft',t('Previous'),`data-place="${previous.id}"`)}
    <button data-place="${next.id}"><small>${t('Stop')} ${i+1} ${t('of')} ${visible.length}</small>
      <strong>${t('Next')} · ${next.name}</strong>${icon('chevronRight')}</button>
    ${round(touring?'pause':'play',t(touring?'Pause tour':'Resume tour'),'id="tour-toggle"')}
  </div>`;
}

function localLink(p) {
  if(p.id==='liwa-dates') return `<section class="producer">
    <h3>${t('Keep this shop handy')}</h3><p>${t('Find it again in Saved, even after the festival.')}</p>
    <button class="secondary" data-save="liwa-dates" aria-pressed="${saved.has(p.id)}">${icon('bookmark')}<span>${t(saved.has(p.id)?'Shop saved':'Save shop')}</span></button>
    <a class="source-link" ${external} href="${p.shop[lang]}">${t('Visit Liwa Dates online')}${icon('external')}</a>
  </section>`;
  if(harvest.stops.includes(p.id) && !(routeView() && isHarvest()))
    return `<button class="trail-link" data-route="0">${icon('route')}${t('See the festival trail')}${icon('arrow')}</button>`;
  return '';
}

// Arabic text replaces each activity's English text by position; the source link stays from places.js.
function thingsToDo(p) {
  const items=byId.get(p.id).activities||[];
  if(!items.length) return '';
  return `<section class="activities"><h3>${t('Things to do')}</h3><ul>${items.map((a,i)=>
    `<li><a ${external} href="${a.source}">${lang==='ar'?arabicPlaces[p.id].activities[i]:a.text}${icon('external')}</a></li>`).join('')}</ul></section>`;
}

function detail(p) {
  const far=fromAbuDhabi(p.lat,p.lon);
  const added=trip.includes(p.id);
  $('details').innerHTML=`<div class="detail-photo">
    ${image(p)}
    ${round('chevronLeft',t('Close details'),'id="back"')}
    ${bookmark(p)}${round('share',t('Share'),'id="share-place"')}
    <a class="photo-by" ${external} href="${p.photoSource}">${p.photoCaption?p.photoCaption+' · ':''}${p.photoCredit}</a>
  </div>
  <div class="detail-body" ${categoryStyle(p)}>
    <span class="kicker">${icon(p.category)}${catName(p)}</span>
    <h1 id="detail-title">${p.name}</h1>
    ${area(p)}<p class="distance">≈ ${km(far.km)} ${t(far.direction)} ${t('of Abu Dhabi city')} · ${t('Straight line')}</p>
    <div class="buttons">
      <button class="primary" data-trip="${p.id}" aria-pressed="${added}">${icon(added?'minus':'plus')}${t(added?'Remove from trip':'Add to trip')}</button>
      <a class="secondary" ${external} href="${directions(p)}">${icon('direction')}${t(p.id==='sir-bani-yas'?'Directions to jetty':'Get directions')}</a>
    </div>
    <p class="lead">${p.summary}</p>${localLink(p)}<p>${p.detail}</p>${thingsToDo(p)}
    <a class="source-link" ${external} href="${p.source}">${p.sourceName}${icon('external')}</a>
    <section id="quiz">${quiz(p)}</section>
  </div>${tourBar(p)}`;
}

function setGuide(open) {
  if(!open) stopTour();
  $('guide').hidden=!open;
  const b=$('guide-toggle');
  b.ariaExpanded=String(open);
  b.innerHTML=icon(open?'expand':'list')+`<span>${t(open?'Full map':'Show places')}</span>`;
  b.ariaLabel=t(open?'Full map':'Show places');
  map?.resize();
  scheduleLayout();
}

function setFilters(open) {
  $('filters').hidden=!open;
  $('filter').ariaExpanded=String(open);
}

function setHash(hash) {
  const url=new URL(location.href);
  url.hash=hash;
  history.replaceState(null,'',url);
}

function stopTour() {
  clearTimeout(tourTimer);
  if(!touring) return;
  touring=false;
  map.setSpin(0);
  document.body.classList.remove('touring');
  if($('tour-toggle')) {
    const b=$('tour-toggle');
    b.innerHTML=icon('play');
    b.title=b.ariaLabel=t('Resume tour');
  }
}

function endCinematic() {
  if(!storyTimers.length) return;
  storyTimers.forEach(clearTimeout);
  storyTimers=[];
  $('cinema').hidden=true;
  document.body.classList.remove('cinematic');
  setGuide(true);
}

function openPlace(id, play=false) {
  if(!byId.has(id)) return;
  endCinematic();
  setFilters(false);
  stopTour();
  touring=play && visible.length>1;
  selectedId=id;
  hidePreview();
  const p=place(id);
  $('guide').classList.add('detail');
  $('details').hidden=false;
  detail(p);
  $('details').scrollTop=0;
  setGuide(true);
  setHash('#'+id);
  map.focus(p.lon,p.lat);
  setHighlight(id);
  if(touring) {
    document.body.classList.add('touring');
    map.setSpin(.00006);
    tourTimer=setTimeout(()=>{
      const i=ids().indexOf(id);
      if(i>=0 && i<visible.length-1) openPlace(visible[i+1].id,true);
      else { stopTour(); toast(t('Tour complete')); }
    },10000);
  }
  $('back').focus({preventScroll:true});
}

function clearDetail() {
  stopTour();
  selectedId=null;
  $('details').hidden=true;
  $('details').replaceChildren();
  $('guide').classList.remove('detail');
  setHash(view==='route'?'#trip='+shared.join(','):'');
  setHighlight(null);
}

function back() {
  const previous=selectedId;
  clearDetail();
  setGuide(true);
  renderResults();
  map.fitPlaces(ids());
  $('results').querySelector(`[data-place="${previous}"]`)?.focus({preventScroll:true});
}

function showView(next) {
  endCinematic();
  view=next;
  setFilters(false);
  clearDetail();
  category='all';
  $('search').value='';
  $('guide-scroll').scrollTop=0;
  setGuide(true);
  renderResults();
  map.fitPlaces(ids());
}

function toggleSaved(id) {
  if(saved.has(id)) saved.delete(id); else saved.add(id);
  toast(t(saved.has(id)?'Saved to your places':'Removed from saved places'));
  save('saved-v1',[...saved]);
  if(view==='saved' && !selectedId) {
    renderResults();
    map.fitPlaces(ids());
  } else {
    for(const el of document.querySelectorAll(`[data-save="${id}"]`)) el.ariaPressed=String(saved.has(id));
    const label=$('details').querySelector('.producer button span');
    if(label) label.textContent=t(saved.has(id)?'Shop saved':'Save shop');
    updateNav();
  }
}

function editTrip(id) {
  const remove=trip.includes(id);
  trip=remove?trip.filter(item=>item!==id):[...trip,id];
  toast(t(remove?'Removed from trip':'Added to trip'));
  save('trip-v1',trip);
  updateNav();
  if(selectedId && view!=='trip') {
    const btn=$('details').querySelector('[data-trip]');
    btn.ariaPressed=String(!remove);
    btn.innerHTML=icon(remove?'plus':'minus')+t(remove?'Add to trip':'Remove from trip');
  } else if(view==='trip') {
    if(selectedId) clearDetail();
    renderResults();
    map.fitPlaces(ids());
  }
}

async function share(hash,title) {
  stopTour();
  const url=location.href.split('#')[0]+hash;
  const stops=selectedId?[place(selectedId)]:visible;
  const text=portable?stops.map((p,i)=>`${i+1}. ${p.name} · ${p.area}\n${p.source}\n${directions(p)}`).join('\n\n'):url;
  try {
    if(navigator.share) await navigator.share(portable?{title,text}:{title,url});
    else {
      await navigator.clipboard.writeText(text);
      toast(t(portable?(selectedId?'Place copied':'Trip copied'):'Link copied'));
    }
  } catch(e) {
    if(e.name==='AbortError') return;
    const input=$('share-dialog').querySelector('textarea');
    $('copy-label').textContent=t(portable?'Copy details':'Copy link');
    input.value=text;
    $('share-dialog').showModal();
    input.select();
  }
}

// The short showcase runs the same cards, camera and route preview as a visitor.
// It never imports stops, awards stamps, changes language or writes to storage.
let demoTimer=0;
function leaveDemo() {
  clearTimeout(demoTimer);
  $('demo').hidden=true;
  document.body.classList.remove('showcase');
}
function playDemo() {
  leaveDemo();
  shared=harvest.stops;
  showView('route');
  if(reduced.matches) return;
  const captions=[
    'Moreeb Dune is the starting point. Where will you go after the race?',
    'Follow the palms. Read about the oasis and answer a question to earn a stamp.',
    'Save the local shop. Its link stays in your guide when you go home.'
  ];
  document.body.classList.add('showcase');
  $('demo').hidden=false;
  function step(i) {
    if(i===harvest.stops.length) {
      leaveDemo();
      showView('route');
      return;
    }
    openPlace(harvest.stops[i]);
    setHash('#demo');
    $('demo-count').textContent=t('Route demo')+' · '+(i+1)+' / 3';
    $('demo-caption').textContent=t(captions[i]);
    demoTimer=setTimeout(()=>step(i+1),8000);
  }
  step(0);
}
function followLink() {
  leaveDemo();
  if(location.hash==='#demo') return playDemo();
  const hash=location.hash;
  if(hash.startsWith('#trip=')) {
    shared=parseTrip(hash);
    showView(shared.length?'route':'explore');
    if(!shared.length) toast(t('Trip link is invalid'));
  } else {
    if(view!=='explore'||category!=='all'||$('search').value||selectedId) showView('explore');
    if(byId.has(hash.slice(1))) openPlace(hash.slice(1));
  }
}

function syncTilt() {
  if(($('tilt').ariaPressed==='true')===map.isTilted()) return;
  $('tilt').ariaPressed=String(map.isTilted());
  $('flat').ariaPressed=String(!map.isTilted());
}

function setTimeOfDay(time) {
  timeOfDay=time;
  for(const b of document.querySelectorAll('[data-time]')) b.ariaPressed=String(b.dataset.time===time);
  document.body.dataset.light=time;
  map.setTimeOfDay(time);
}

function playFlyover() {
  showView('explore');
  if(reduced.matches) { openPlace(visible[0].id,true); return; }
  document.body.classList.add('cinematic');
  setGuide(false);
  $('cinema').hidden=false;
  $('skip').focus();
  map.flyover();
  story.forEach(([title,line],i)=>{
    const caption=()=>{
      if(i===2 && timeOfDay==='day') setTimeOfDay('golden');
      $('caption').innerHTML=`<strong>${t(title)}</strong><span>${t(line)}</span>`;
    };
    if(!i) caption();
    else storyTimers.push(setTimeout(caption,i*2350));
  });
  storyTimers.push(setTimeout(()=>openPlace(places[0].id,true),9800));
}
const story=[
  ['The Arabian Gulf coast','Islands, wildlife reserves and turquoise shallows'],
  ['Al Dhafra','The largest region of Abu Dhabi'],
  ['Rub’ al Khali','The great dunes of the Empty Quarter'],
  ['Liwa Oasis','Date palms on the edge of the sands']
];
// Desert wind synthesised from filtered noise, so there is no audio file to download.
function toggleSound(){
  const on=$('sound').getAttribute('aria-pressed')!=='true';
  try{
    if(!wind){
      const ctx=new AudioContext(), noise=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate), data=noise.getChannelData(0);
      for(let i=0;i<data.length;i++) data[i]=Math.random()*2-1;
      const source=ctx.createBufferSource(), band=ctx.createBiquadFilter(), gusts=ctx.createGain(), master=ctx.createGain();
      source.buffer=noise;source.loop=true;band.type='bandpass';band.frequency.value=380;band.Q.value=.9;gusts.gain.value=.7;master.gain.value=0;
      for(const [param,rate,depth] of [[band.frequency,.09,230],[gusts.gain,.13,.3]]){
        const lfo=ctx.createOscillator(), amount=ctx.createGain();lfo.frequency.value=rate;amount.gain.value=depth;lfo.connect(amount).connect(param);lfo.start();
      }
      source.connect(band).connect(gusts).connect(master).connect(ctx.destination);source.start();
      wind={ctx,master};
    }
    if(on) wind.ctx.resume();
    wind.master.gain.setTargetAtTime(on?.28:0,wind.ctx.currentTime,.8);
    $('sound').setAttribute('aria-pressed',String(on));$('sound').innerHTML=icon(on?'sound':'mute');
    toast(t(on?'Desert wind on':'Sound off'));
  }catch{toast(t('Sound is not available in this browser'));}
}


function refreshSearch() {
  $('guide-scroll').scrollTop=0;
  renderResults();
  map.fitPlaces(ids());
}
$('search').oninput=refreshSearch;
$('sort').onchange=renderResults;
$('filter').onclick=()=>setFilters($('filters').hidden);
$('filters').onclick=e=>{
  const b=e.target.closest('[data-category]');
  if(!b) return;
  category=b.dataset.category;
  setFilters(false);
  $('filter').focus();
  refreshSearch();
};

function interruptDemo() {
  if($('demo').hidden) return;
  leaveDemo();
  if(selectedId) setHash('#'+selectedId);
}
$('demo-exit').onclick=()=>{leaveDemo();showView('route');};
document.addEventListener('pointerdown',e=>{if(!e.target.closest('#demo')) interruptDemo();},true);
document.addEventListener('keydown',e=>{if(!e.target.closest('#demo')||e.key==='Escape') interruptDemo();},true);
$('details').addEventListener('wheel',interruptDemo,{passive:true});
document.addEventListener('click',e=>{
  interruptDemo();
  if(!e.target.closest('#filter,#filters')) setFilters(false);
  const b=e.target.closest('button');
  if(!b) return;
  const d=b.dataset;
  if(b.closest('.map-tools,#view-control') && b.id!=='sound') stopTour();
  if(d.view) showView(d.view);
  else if(d.time) setTimeOfDay(d.time);
  else if(d.place) openPlace(d.place);
  else if(d.trip) editTrip(d.trip);
  else if(d.save) toggleSaved(d.save);
  else if(d.route) {
    shared=routes[Number(d.route)].stops;
    showView('route');
  } else if(d.step) {
    routeIndex=(routeIndex+Number(d.step)+routes.length)%routes.length;
    b.closest('.poster').outerHTML=featured();
    $('guide').querySelector(`[data-step="${d.step}"]`).focus({preventScroll:true});
  } else if(d.move) {
    const id=b.closest('li').dataset.card;
    const i=trip.indexOf(id), j=i+Number(d.move);
    if(!trip[j]) return;
    [trip[i],trip[j]]=[trip[j],trip[i]];
    save('trip-v1',trip);
    renderResults();
    const row=$('results').querySelector(`[data-card="${id}"]`);
    (row.querySelector(`[data-move="${d.move}"]:enabled`)||row.querySelector('[data-move]:enabled')).focus();
  } else if(d.answer) {
    stopTour();
    if(Number(d.answer)===challenges[selectedId].answer) {
      stamps.add(selectedId);
      $('quiz').innerHTML=quiz(place(selectedId));
      $('quiz').querySelector('button').focus({preventScroll:true});
      toast(t(stamps.size===places.length?'You collected all nine stamps!':'Stamp earned'));
      save('stamps-v1',[...stamps]);
    } else {
      b.disabled=true;
      $('feedback').textContent=t('Try again');
    }
  } else if(b.id==='back') back();
  else if(b.id==='play-route') openPlace(visible[0].id,true);
  else if(b.id==='share-trip') share('#trip='+ids().join(','),t('My trip')+' · '+t('Al Dhafra'));
  else if(b.id==='share-place') share('#'+selectedId,place(selectedId).name);
  else if(b.id==='tour-toggle') touring?stopTour():openPlace(selectedId,true);
  else if(b.id==='import') {
    trip.push(...newTripStops());
    save('trip-v1',trip);
    showView('trip');
  }
});

for(const event of ['pointerover','focusin']) $('results').addEventListener(event,e=>{
  const card=e.target.closest('[data-card]');
  if(card && e.pointerType!=='touch') showPreview(place(card.dataset.card));
});
for(const event of ['pointerleave','focusout']) $('results').addEventListener(event,scheduleHidePreview);

$('guide-toggle').onclick=()=>setGuide($('guide').hidden);
$('flyover').onclick=playFlyover;
$('skip').onclick=()=>showView('explore');
$('sound').onclick=toggleSound;
$('compass').onclick=()=>{
  if(selectedId) back();
  map.reset();
};
$('reset').onclick=()=>selectedId?back():map.fitPlaces(ids());
$('zoom-in').onclick=()=>map.zoomBy(1.4);
$('zoom-out').onclick=()=>map.zoomBy(1/1.4);
$('rotate-left').onclick=()=>map.rotateBy(-25);
$('rotate-right').onclick=()=>map.rotateBy(25);
$('tilt').onclick=()=>map.setTilted(true);
$('flat').onclick=()=>map.setTilted(false);
$('credits-button').onclick=()=>{stopTour();hidePreview();$('credits-dialog').showModal();};
$('language').onclick=()=>{
  if(storyTimers.length) showView('explore');
  stopTour();
  lang=lang==='en'?'ar':'en';
  save('language',lang);
  translate();
  setGuide(true);
  renderResults();
  if(selectedId) detail(place(selectedId));
  measureLabels();
};
function measureLabels() {
  document.fonts.ready.then(()=>{
    for (const pin of pins) pin.node.fullWidth=null;
    scheduleLayout();
  });
}
document.addEventListener('keydown',e=>{
  if(document.querySelector('dialog[open]')) return;
  if(e.key==='Escape'){
    hidePreview();
    if(storyTimers.length) showView('explore');
    else if(!$('filters').hidden) {setFilters(false);$('filter').focus();}
    else if($('guide').hidden) setGuide(true);
    else if(selectedId) back();
    else if(view==='route') showView('explore');
  }
});
document.addEventListener('visibilitychange',()=>{if(document.hidden) {interruptDemo();stopTour();if(storyTimers.length)showView('explore');}});
$('details').addEventListener('wheel',stopTour,{passive:true});
$('details').addEventListener('touchmove',stopTour,{passive:true});

fillIcons();
translate();
renderResults();
setGuide(true);
// Safari zooms the whole page on a pinch over pins or map buttons; the map handles its own pinch instead.
$('map-pane').addEventListener('gesturestart',e=>e.preventDefault());
map=createMap($('terrain'),{
  onChange:scheduleLayout,
  onInteract:()=>{hidePreview();endCinematic();stopTour();},
  onReady:()=>{
    if(selectedId) {
      const p=place(selectedId);
      map.focus(p.lon,p.lat);
      if(touring) map.setSpin(.00006);
    }
    scheduleLayout();
  },
  onHover:id=>{if(id) showPreview(place(id));else scheduleHidePreview();},
  onPick:openPlace
});
if(location.hash) followLink();
window.addEventListener('hashchange',followLink);
window.addEventListener('resize',measureLabels);
measureLabels();
if(!portable && 'serviceWorker' in navigator && window.isSecureContext) {
  navigator.serviceWorker.register('./sw.js').then(()=>navigator.serviceWorker.ready).then(()=>{
    offline=true;
    $('offline').textContent=t('Atlas available offline. External links need internet.');
  }).catch(()=>{ /* The online atlas still works in browsers with storage disabled. */ });
}
