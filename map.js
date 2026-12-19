// Local mosaic coordinates in Web Mercator at zoom 10.
import { places } from './places.js?v=10';
import { sceneryItems } from './scenery.js?v=10';
import { WORLD_WIDTH as W, WORLD_HEIGHT as H, COLS, ROWS, makeRenderer, softwareModel, rasterize } from './world-render.js?v=10';
const asset = name => new URL(`./assets/${name}`, import.meta.url).href;
const clamp = (x, min, max) => Math.max(min, Math.min(max, x));
const mix = (a, b, t) => a + (b - a) * t;
const smooth = t => t * t * (3 - 2 * t);
const radians = Math.PI / 180;
const mercator = (lon, lat) => ({
  x: ((lon + 180) / 360 * 1024 - 654) * 256,
  y: ((1 - Math.asinh(Math.tan(lat * radians)) / Math.PI) * 512 - 436) * 256,
});
const geographic = (x, y) => ({
  lon: ((x / 256 + 654) / 1024) * 360 - 180,
  lat: Math.atan(Math.sinh(Math.PI * (1 - 2 * (y / 256 + 436) / 1024))) / radians,
});
const home = { ...mercator(53.34, 23.63), z:0, zoom: 1, pitch: .88, bearing: .18 };
const dunes = { ...mercator(53.84, 23.07), z:0, zoom: 2.45, pitch: 1.03, bearing: -.33 };
const coast = { ...mercator(52.86, 24.12), z:0, zoom: 1.3, pitch: .94, bearing: .11 };
const liwa = { ...mercator(53.82, 23.13), z:0, zoom: 2.55, pitch: .99, bearing: -.31 };
// Separate adjacent miniatures without changing any coordinates used for directions.
const locations=places.map(({id,lon,lat})=>{
  const {x,y}=mercator(lon,lat);
  const [dx,dy,size]=({
    'liwa-oasis':[-46,-8,1.28], 'al-meel-fort':[18,0,1.25], 'moreeb-dune':[0,8,1.20],
    'liwa-dates':[-24,-19,1.36], jamr:[20,15,1.36], 'qasr-al-sarab':[0,0,1.52],
    'dhafeer-fort':[-71,51,.8], 'mezairaa-fort':[30,-69,.8]
  })[id] || [0,0,1.86];
  return {id,x:x+dx,y:y+dy,size};
});

export function createMap(container, { onChange = () => {}, onInteract = () => {}, onHover = () => {}, onPick = () => {}, onReady = () => {} } = {}) {
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const state = { ...home };
  let framed = locations;
  let width = 1, height = 1, scale = 1, base = 1, distance = 1, frame = 0;
  let renderer, grid, animation, destroyed = false, visited = false, tilted = true;
  let highlight=null, hovered=null, lastHit=null, press=null;
  let dusk=0, duskTarget=0, night=0, nightTarget=0, spin=0, lastFrame=0, lastView='';
  let visibleIds=new Set(places.map(p=>p.id));
  const pointers = new Map();
  const abort = new AbortController();
  const listen = (element, event, fn, options = {}) => element.addEventListener(event, fn, { ...options, signal: abort.signal });
  const surface = document.createElement('div');
  surface.style.cssText = 'position:absolute;inset:0;overflow:hidden;touch-action:none;cursor:grab;user-select:none;background:#dcd0a9';
  const image = new Image();
  image.alt = ''; image.draggable = false;
  image.style.cssText = `position:absolute;left:0;top:0;width:${W}px;height:${H}px;max-width:none;max-height:none;transform-origin:0 0;pointer-events:none`;
  const canvas = document.createElement('canvas');
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
  canvas.hidden = true;
  const models=document.createElement('canvas');
  models.style.cssText=canvas.style.cssText;
  const ctx=models.getContext('2d');
  let software=[];
  surface.append(image, canvas, models);
  container.prepend(surface);

  function metrics() {
    scale = base * state.zoom;
    distance = Math.max(width, height) * 2.8;
  }
  function planeOffset(px, py) {
    const dy=py-height/2, z=renderer?state.z*scale:0;
    const cos=Math.cos(state.pitch), sin=Math.sin(state.pitch);
    const groundY=(dy*(1+z*cos/distance)-z*sin)/(cos+dy*sin/distance);
    const x=(px-width/2)*(1-(groundY*sin-z*cos)/distance)/scale,y=groundY/scale;
    const c=Math.cos(state.bearing),s=Math.sin(state.bearing);
    return {x:c*x-s*y,y:s*x+c*y};
  }
  function constrain() {
    metrics();
    const bounds=()=>{
      const corners=[planeOffset(0,0),planeOffset(width,0),planeOffset(0,height),planeOffset(width,height)];
      return [Math.min(...corners.map(p=>p.x)),Math.max(...corners.map(p=>p.x)),
        Math.min(...corners.map(p=>p.y)),Math.max(...corners.map(p=>p.y))];
    };
    let edges=bounds();
    const cover=Math.max((edges[1]-edges[0])/W,(edges[3]-edges[2])/H)*1.008;
    if (cover > 1) { state.zoom *= cover; metrics(); }
    if(cover>1)edges=bounds();
    // Nudge along the longer screen axis when the fitted camera meets the edge of the terrain.
    if(framed && !animation){
      if(width>height)state.y+=(clamp(state.x,-edges[0],W-edges[1])-state.x)*Math.tan(state.bearing);
      else state.x-=(clamp(state.y,-edges[2],H-edges[3])-state.y)*Math.tan(state.bearing);
    }
    state.x=clamp(state.x,-edges[0],W-edges[1]);
    state.y=clamp(state.y,-edges[2],H-edges[3]);
  }
  function elevation(x, y) {
    if (!grid) return 0;
    const gx = clamp(x / W * (COLS - 1), 0, COLS - 1.0001), gy = clamp(y / H * (ROWS - 1), 0, ROWS - 1.0001);
    const ix = Math.floor(gx), iy = Math.floor(gy), dx = gx - ix, dy = gy - iy, n = iy * COLS + ix;
    if (dx + dy < 1) return grid[n] * (1 - dx - dy) + grid[n + 1] * dx + grid[n + COLS] * dy;
    return grid[n + 1] * (1 - dy) + grid[n + COLS] * (1 - dx) + grid[n + COLS + 1] * (dx + dy - 1);
  }
  // Grade the sand beneath enlarged buildings so walls meet the ground, even on steep dunes.
  function levelGround() {
    const step=W/(COLS-1);
    for (const {id,x,y,size} of locations) {
      if(id==='mamsha-al-mugheirah')continue;
      const island=id==='delma-museum'||id==='sir-bani-yas';
      const z=island?5:elevation(x,y),radius=size*(island?41:id==='moreeb-dune'?63:53);
      const reach=radius*1.6;
      for(let j=Math.floor((y-reach)/step);j*step<y+reach;j++){
        for(let i=Math.floor((x-reach)/step);i*step<x+reach;i++){
          let r=Math.hypot(i*step-x,(j*step-y)*1.4)/radius;
          if(island)r+=.1*Math.sin(i*.98+j*.23)+.08*Math.cos(j*1.6-i*.24);
          if(r<1.6)grid[j*COLS+i]=mix(z,grid[j*COLS+i],smooth(clamp((r-1)/.6,0,1)));
        }
      }
    }
  }
  function screen(x,y,heightAboveSea) {
    const dx=(x-state.x)*scale,dy0=(y-state.y)*scale,z=(heightAboveSea-(renderer?state.z:0))*scale;
    const c=Math.cos(state.bearing),s=Math.sin(state.bearing),dy=dy0*c-dx*s;
    // Clamp to the near clipping plane so off-screen route lines never flip across the map.
    const w = Math.max(.5,1 - (dy * Math.sin(state.pitch) + z * Math.cos(state.pitch)) / distance);
    return {x:width/2+(dx*c+dy0*s)/w,y:height/2+(dy*Math.cos(state.pitch)-z*Math.sin(state.pitch))/w,w};
  }
  function project(lon,lat){
    const p=mercator(lon,lat);return screen(p.x,p.y,renderer?elevation(p.x,p.y):0);
  }
  function boundsFor(obj){
    const bounds=obj.bounds,pts=[],size=obj.size*(1+obj.movement*.095);
    for(const x of [bounds[0],bounds[3]])for(const y of [bounds[1],bounds[4]])for(const z of [bounds[2],bounds[5]]){
      pts.push(screen(obj.x+x*size,obj.y+y*size,obj.base[2]+z*size+5*obj.movement));
    }
    const xs=pts.map(p=>p.x),ys=pts.map(p=>p.y);
    const left=Math.min(...xs),right=Math.max(...xs),top=Math.min(...ys),bottom=Math.max(...ys);
    return {x:(left+right)/2,y:bottom,top,left,width:right-left,height:bottom-top};
  }
  function projectLandmark(id){
    const obj=(renderer?.objects||software).find(o=>o.id===id);
    if(obj)return boundsFor(obj);
    const loc=locations.find(o=>o.id===id);
    if(!loc)return null;
    const p=screen(loc.x,loc.y,0);
    return {...p,top:p.y,left:p.x,width:0,height:0};
  }
  function pick(pos) {

    let best=null,depth=Infinity;
    for(const obj of renderer?.objects||software){
      if(!obj.visible)continue;
      const b=boundsFor(obj);
      if(pos.x<b.left-3||pos.x>b.left+b.width+3||pos.y<b.top-3||pos.y>b.y+3)continue;
      const s=obj.size*(1+.095*obj.movement),turn=-.065*obj.movement;
      const ct=Math.cos(turn),st=Math.sin(turn),flex=obj.movement*obj.breathe;
      const vertex=i=>{
        const x=obj.positions[i]+(obj.motion?.[i]||0)*flex;
        const y=obj.positions[i+1]+(obj.motion?.[i+1]||0)*flex;
        const z=obj.positions[i+2]+(obj.motion?.[i+2]||0)*flex;
        return screen(obj.x+s*(ct*x-st*y),obj.y+s*(st*x+ct*y),obj.base[2]+s*z+5*obj.movement);
      };
      for(let i=0;i<obj.positions.length;i+=9){
        const a=vertex(i),b=vertex(i+3),c=vertex(i+6);
        const abx=b.x-a.x,aby=b.y-a.y,acx=c.x-a.x,acy=c.y-a.y;
        const det=abx*acy-aby*acx;if(Math.abs(det)<.0001)continue;
        const dx=pos.x-a.x,dy=pos.y-a.y,u=(dx*acy-dy*acx)/det,v=(abx*dy-aby*dx)/det;
        if(u<0||v<0||u+v>1)continue;
        const w=a.w+u*(b.w-a.w)+v*(c.w-a.w);
        if(w<depth){best=obj.id;depth=w;}
      }
    }
    return best;
  }
  function hover(id){
    if(hovered!==id){hovered=id;onHover(id);}
    if(!id)lastHit=null;
    surface.style.cursor=id?'pointer':'grab';
  }
  function targetAt(pos){
    const id=pick(pos);
    if(id){lastHit={...pos,id};return id;}
    // A canopy or awning can lift away from a stationary pointer during hover.
    if(hovered && lastHit?.id===hovered && Math.hypot(pos.x-lastHit.x,pos.y-lastHit.y)<7) return hovered;
    return null;
  }
  const center = () => geographic(state.x, state.y);
  const metersPerPixel = () => 40075016.686 * Math.cos(center().lat * radians) / (262144 * scale);
  // Eases lighting toward its target over about two seconds, so shadows visibly swing at sunset.
  const settle=(value,target,dt)=>{
    const next=motion.matches?target:value+(target-value)*(1-Math.exp(-dt/360));
    return Math.abs(next-target)<.004?target:next;
  };
  function drawSoftware() {
    if(!ctx||!software.length) return;
    const ratio=Math.min(1.5,devicePixelRatio||1);
    const w=Math.round(width*ratio),h=Math.round(height*ratio);
    if(models.width!==w||models.height!==h){models.width=w;models.height=h;}
    ctx.setTransform(ratio,0,0,ratio,0,0);
    ctx.clearRect(0,0,width,height);
    for (const obj of software) {
      if(!obj.visible) continue;
      const box=boundsFor(obj);
      if(box.left>=width||box.top>=height||box.y<0||box.left+box.width<0||box.width<2)continue;
      const factor=Math.min(2,512/Math.max(box.width,box.height));
      const sw=Math.ceil(box.width*factor),sh=Math.ceil(box.height*factor);
      if(sw<1||sh<1)continue;
      if(!obj.tile){
        obj.tile=document.createElement('canvas');
        obj.ctx=obj.tile.getContext('2d');
      }
      if(!obj.ctx) continue;
      if(obj.tile.width!==sw||obj.tile.height!==sh||!obj.pixels){
        obj.tile.width=sw;obj.tile.height=sh;
        obj.pixels=obj.ctx.createImageData(sw,sh);
        obj.depth=new Float32Array(sw*sh);
      }
      rasterize(obj,screen,{left:box.left,top:box.top,width:sw,height:sh,ratio:factor},obj.pixels.data,obj.depth);
      obj.ctx.putImageData(obj.pixels,0,0);
      const foot=screen(obj.x,obj.y,0);
      ctx.fillStyle='#5b382533';
      ctx.beginPath();ctx.ellipse(foot.x,foot.y,box.width*.37,box.width*.1,0,0,2*Math.PI);ctx.fill();
      ctx.drawImage(obj.tile,box.left,box.top,sw/factor,sh/factor);
    }
  }
  function draw(now) {
    frame = 0;
    if (destroyed) return;
    const dt=Math.min(120,now-lastFrame);
    if (animation) {
      const t = clamp((now - animation.start) / animation.ms, 0, 1);
      const points = animation.path, leg = (points.length - 1) * t, index = Math.min(Math.floor(leg), points.length - 2);
      const fraction = smooth(leg - index), a = points[index], b = points[index + 1];
      for (const key of ['x', 'y', 'z', 'zoom', 'pitch','bearing']) state[key] = mix(a[key], b[key], fraction);
      // Long hops rise and dive back in, like a drone, instead of sliding flat across the map.
      if (animation.dip) state.zoom *= 1 - animation.dip * Math.sin(Math.PI * fraction);
      if (t === 1) animation = null;
    } else if (spin && !pointers.size && !motion.matches) {
      // Slow orbit: cap at ~60fps, it gains nothing from a 144Hz display.
      if (dt < 15) { requestDraw(); return; }
      state.bearing += spin * dt;
    }
    constrain();
    const view=[state.x,state.y,state.z,state.zoom,state.pitch,state.bearing,width,height].join();
    // Ambient-only frames (waves, clouds, sway) run at ~30fps to save battery.
    if(!animation&&renderer&&view===lastView&&hovered===null&&dusk===duskTarget&&night===nightTarget&&now-lastFrame<32){requestDraw();return;}
    lastFrame=now;
    dusk=settle(dusk,duskTarget,dt);night=settle(night,nightTarget,dt);
    let movingModel=false;
    if(renderer)movingModel=renderer.draw(state,width,height,scale,distance,now,highlight,motion.matches,dusk,night);
    else image.style.transform=`translate(${width/2}px,${height/2}px) perspective(${distance}px) rotateX(${state.pitch}rad) rotateZ(${-state.bearing}rad) scale(${scale}) translate(${-state.x}px,${-state.y}px)`;
    if(!renderer) drawSoftware();
    // Labels only need re-layout when the camera or a hovered model moves.
    if(view!==lastView||renderer?.objects.some(o=>o.movement>0&&o.movement<1)||!renderer){lastView=view;onChange({...center(),zoom:state.zoom,tilted,metersPerPixel:metersPerPixel(),bearing:state.bearing/radians});}
    if(animation||movingModel||dusk!==duskTarget||night!==nightTarget||spin)requestDraw();
  }
  function requestDraw() { if (!frame && !destroyed) frame = requestAnimationFrame(draw); }
  function closeup({x,y,size=1}) {
    const fit=Math.min(3,Math.min(width*.43,height*.46)/(size*112));
    // Orbit the centre of the model, so its roof stays in view on short screens.
    return {x,y,z:elevation(x,y)+size*22,zoom:Math.min(10,fit/base),pitch:tilted ? .98 : 0,bearing:-.28};
  }
  // Fit the rotated landscape to the pane, allowing for the wider near edge of the view.
  function framing(group) {
    if(group.length===1)return closeup(group[0]);
    const pitch=tilted?clamp(width/height*1.32,.52,.78):0;
    const bearing=clamp(Math.atan(width/height)-Math.atan(1.5),-.68,.54);
    const c=Math.cos(bearing),s=Math.sin(bearing);
    const xs=group.map(p=>p.x*c+p.y*s),ys=group.map(p=>p.y*c-p.x*s);
    const top=Math.min(...ys)-130,bottom=Math.max(...ys)+76;
    const halfW=width/2-Math.min(58,width*.115),halfH=height/2-Math.min(94,height*.16);
    const slope=Math.sin(pitch)/distance;
    const midY=(top+bottom)/2+(bottom-top)/2*halfH*slope/Math.cos(pitch);
    const left=Math.min(...xs.map((x,i)=>x-halfW*slope*(ys[i]-midY)))-96;
    const right=Math.max(...xs.map((x,i)=>x+halfW*slope*(ys[i]-midY)))+96;
    const midX=(left+right)/2;
    const fit=Math.min(2*halfW/(right-left),2*halfH/((bottom-top)*Math.cos(pitch)),2.1);
    return {x:midX*c-midY*s,y:midX*s+midY*c,z:0,zoom:Math.min(10,fit/base),pitch,bearing};
  }
  function resize() {
    const w = Math.max(1, container.clientWidth), h = Math.max(1, container.clientHeight);
    const dpr = Math.min(devicePixelRatio || 1, 1.75);
    if (w===width && h===height && canvas.width===Math.round(w*dpr) && canvas.height===Math.round(h*dpr)) return;
    width=w;height=h;
    canvas.width = Math.round(width * dpr); canvas.height = Math.round(height * dpr);
    base = Math.min(width / 1980, height / 1210);
    metrics();
    if(framed){animation=null;Object.assign(state,framing(framed));}
    constrain(); requestDraw();
  }
  function stop() { visited = true; animation = null; spin = 0; framed = null; }
  function move(path, ms, dip = 0) {
    const turn=2*Math.PI;
    path[0].bearing-=Math.round((path[0].bearing-path[1].bearing)/turn)*turn;
    if (motion.matches) Object.assign(state, path.at(-1));
    else animation = { path, ms, dip, start: performance.now() };
    constrain(); requestDraw();
  }
  function flyover() {
    stop(); tilted = true;
    const arrival={...liwa,zoom:clamp(1.28/base,2.15,5.4)};
    Object.assign(state, motion.matches ? arrival : coast);
    move([coast, {...home,zoom:1.16}, {...dunes,zoom:arrival.zoom*.86}, arrival], 7600);
  }
  function fitPlaces(ids) {
    stop();
    const group=locations.filter(p=>ids?.includes(p.id));
    framed=group.length ? group : locations;
    move([{...state},framing(framed)],480);
  }
  function reset() { tilted=true;fitPlaces(); }
  function focus(lon, lat) {
    stop();
    resize();
    const index=places.findIndex(p=>p.lon===lon && p.lat===lat);
    const target=closeup(locations[index] || mercator(lon,lat));
    const hop=Math.min(1,Math.hypot(target.x-state.x,target.y-state.y)*scale/Math.max(width,height));
    move([{...state},target],640+900*hop,.55*hop);
  }
  // Slow orbit around the screen centre in radians per millisecond; any interaction stops it.
  function setSpin(rate){ spin=motion.matches?0:rate;if(spin)framed=null;requestDraw(); }
  function setTilted(value) {
    tilted = Boolean(value);
    if(framed)return fitPlaces(framed.map(p=>p.id));
    stop();
    move([{ ...state }, { ...state, pitch: tilted ? home.pitch : 0 }], 400);
  }
  function rotateBy(degrees){
    stop();move([{...state},{...state,bearing:state.bearing+degrees*radians}],320);
  }
  function setTimeOfDay(time){
    duskTarget=Number(time==='golden');nightTarget=Number(time==='night');
    models.style.filter=image.style.filter={golden:'sepia(.35) saturate(1.25) hue-rotate(-12deg) brightness(.95)',night:'sepia(.85) hue-rotate(173deg) saturate(1.75) brightness(.55)'}[time]||'';
    requestDraw();
  }
  function setHighlight(id){if(id!==highlight){highlight=id;requestDraw();}}
  function setVisiblePlaces(ids){
    visibleIds=new Set(ids);
    for(const obj of renderer?.objects||software)obj.visible=visibleIds.has(obj.id);
    if(!visibleIds.has(highlight))setHighlight(null);
    if(hovered&&!visibleIds.has(hovered))hover(null);
    requestDraw();
  }
  function scaleAt(factor, from, to = from) {
    const anchor = planeOffset(from.x, from.y);
    state.zoom = clamp(state.zoom * factor, .74, 10);
    metrics();
    const target = planeOffset(to.x, to.y);
    state.x += anchor.x - target.x; state.y += anchor.y - target.y;
    constrain(); requestDraw();
  }
  function zoomBy(factor) {
    stop(); scaleAt(factor, { x: width / 2, y: height / 2 });
  }
  const local = event => { const rect = surface.getBoundingClientRect(); return { x: event.clientX - rect.left, y: event.clientY - rect.top }; };
  function gesture() {
    const [a, b] = pointers.values();
    return b ? { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, gap: Math.max(1, Math.hypot(a.x - b.x, a.y - b.y)), angle: Math.atan2(b.y - a.y, b.x - a.x) } : { ...a, gap: 1 };
  }
  // Turn the map around the point between two fingers, so that point stays under them.
  function twistAt(turn, at) {
    const anchor = planeOffset(at.x, at.y);
    state.bearing -= turn; metrics();
    const target = planeOffset(at.x, at.y);
    state.x += anchor.x - target.x; state.y += anchor.y - target.y;
    constrain(); requestDraw();
  }
  let lastTap = null, twist = 0, twisting = false;
  // Begins a drag, pinch or tap. A pin passes its own place in, so a drag that starts on a pin still moves the map.
  function begin(e, place) {
    stop(); onInteract(); container.focus({ preventScroll: true });
    const at=local(e);
    // Fingers wobble more than a mouse, so a touch only counts as a drag once it travels further.
    press=pointers.size?null:{...at,id:e.pointerId,place:place||targetAt(at),orbit:e.button===2||e.shiftKey,slop:e.pointerType==='mouse'?4:10};
    twist=0;twisting=false;
    pointers.set(e.pointerId,at);surface.setPointerCapture(e.pointerId);surface.style.cursor='grabbing';
  }
  listen(surface, 'pointerdown', e => {
    if (e.button !== 0 && e.button!==2) return;
    begin(e);
  });
  listen(surface,'contextmenu',e=>e.preventDefault());
  listen(surface,'pointerleave',()=>{if(!pointers.size)hover(null);});
  listen(surface, 'pointermove', e => {
    if(!pointers.has(e.pointerId)){if(e.pointerType!=='touch')hover(targetAt(local(e)));return;}
    const previous = gesture(); pointers.set(e.pointerId, local(e)); const next = gesture();
    if(press&&Math.hypot(next.x-press.x,next.y-press.y)>press.slop){press.dragged=true;hover(null);surface.style.cursor='grabbing';}
    if(press?.orbit){state.bearing-=(next.x-previous.x)*.005;constrain();requestDraw();}
    else {
      scaleAt(next.gap / previous.gap, previous, next);
      if(next.angle!==undefined&&previous.angle!==undefined){
        let turn=next.angle-previous.angle;
        turn-=Math.round(turn/(2*Math.PI))*2*Math.PI;
        // Only turn once the fingers clearly twist, so a plain pinch does not tilt the map sideways.
        if(Math.abs(turn)<.5){twist+=turn;if(twisting||Math.abs(twist)>.2){twistAt(twisting?turn:twist,next);twisting=true;}}
      }
    }
  });
  const release=e=>{
    if(!pointers.has(e.pointerId))return;
    if(e.type==='pointerup'&&press?.id===e.pointerId&&!press.dragged&&!press.orbit){
      const at=local(e), id=press.place || targetAt(at);
      if(id){lastTap=null;onPick(id);}
      else if(e.pointerType!=='mouse'){
        // Double tap empty ground to zoom in there, as in other map apps.
        if(lastTap&&e.timeStamp-lastTap.time<350&&Math.hypot(at.x-lastTap.x,at.y-lastTap.y)<32){lastTap=null;scaleAt(1.8,at);}
        else lastTap={...at,time:e.timeStamp};
      }
    }
    press=null;pointers.delete(e.pointerId);
    twist=0;twisting=false;
    if(!pointers.size)surface.style.cursor='grab';
  };
  for (const event of ['pointerup', 'pointercancel', 'lostpointercapture']) listen(surface, event, release);
  listen(surface, 'wheel', e => {
    e.preventDefault(); stop(); onInteract();
    const units = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? height : 1;
    scaleAt(Math.exp(-clamp(e.deltaY * units, -240, 240) * .0019), local(e));
  }, { passive: false });
  listen(container, 'keydown', e => {
    const keys = { ArrowLeft: [-60, 0], ArrowRight: [60, 0], ArrowUp: [0, -60], ArrowDown: [0, 60] };
    if (!(e.key in keys) && !['+', '=', '-', 'Home'].includes(e.key)) return;
    e.preventDefault(); stop(); onInteract();
    if (e.key in keys) {
      const [dx,dy]=keys[e.key],change=planeOffset(width/2+dx,height/2+dy);
      state.x+=change.x;state.y+=change.y;constrain();requestDraw();
    }
    else if (e.key === 'Home') reset(); else zoomBy(e.key === '-' ? .8 : 1.25);
  });
  listen(motion, 'change', () => {
    if(motion.matches){
      spin=0;
      if(animation){Object.assign(state,animation.path.at(-1));animation=null;}
    }
    requestDraw();
  });
  listen(canvas, 'webglcontextlost', e => {
    e.preventDefault();renderer=null;syncRenderer();hover(null);requestDraw();
  });
  listen(canvas,'webglcontextrestored',buildScene);
  const observer = new ResizeObserver(resize);
  observer.observe(container); resize();
  async function load() {
    image.src=asset('desert-world.webp');
    const heights=fetch(asset('dunes.bin'),{signal:abort.signal}).then(async r=>r.ok?new Uint8Array(await r.arrayBuffer()):null).catch(()=>null);
    try{await image.decode();}catch{image.src=asset('terrain-preview.webp');await image.decode().catch(()=>{});}
    const bytes=await heights;
    if(destroyed)return;
    if(bytes?.length===COLS*ROWS){
      grid=Float32Array.from(bytes,n=>n/1.8);
      levelGround();
    }
    buildScene();
    onReady(!visited);
  }
  function buildScene(){
    if(grid && image.naturalWidth){
      let props=[];
      try{props=sceneryItems(image,W,H,elevation,(lon,lat)=>mercator(lon,lat),locations);}catch{}
      try{renderer=makeRenderer(canvas,grid,image,locations,elevation,props);}catch{renderer=null;}
    }
    lastView='';
    syncRenderer();
  }
  function syncRenderer() {
    software=!renderer&&ctx?locations.map(softwareModel):[];
    models.hidden=!software.length;
    container.dataset.renderMode=renderer?'models':software.length?'software':'image';
    canvas.hidden=!renderer;image.hidden=Boolean(renderer);
    setVisiblePlaces(visibleIds);
  }
  load().catch(() => { if (!destroyed) requestDraw(); });
  return { project,projectLandmark,zoomBy,grab:(e,id)=>{if(e.button===0)begin(e,id);},reset,fitPlaces,focus,flyover,resize,setHighlight,setVisiblePlaces,rotateBy,
    getBearing:()=>state.bearing/radians,getCenter: center, getZoom: () => state.zoom, getMetersPerPixel: metersPerPixel,
    setTilted, isTilted: () => tilted, setTimeOfDay, setSpin,
    destroy() { destroyed = true; abort.abort(); observer.disconnect(); cancelAnimationFrame(frame); renderer?.dispose(); surface.remove(); },
  };
}
