// Hand-built miniatures. Local axes point east, south and up.
const C = {
  plaster: '#e8c496', limestone: '#f4dfbb', clay: '#bc8662', ochre: '#d79e63',
  copper: '#ad684d', dark: '#523f36', timber: '#8d6046', reed: '#c09a68',
  sage: '#719763', green: '#4a7759', leaf: '#91aa6a', deep: '#365f4c',
  aqua: '#61b9ae', blue: '#4a999f', sand: '#eac083', stone: '#af9576',
  white: '#f6ead0', rust: '#c56946', teal: '#42867d', date: '#774332',
  // Windows and doorways: the shader lights this exact color after dusk.
  lamp: '#4f3b33'
};
const palette = new Map();
function rgb(hex) {
  if (!palette.has(hex)) palette.set(hex, [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255));
  return palette.get(hex);
}
const circle = Math.PI * 2;
const still = [0, 0, 0];
const add = (a, b) => a.map((v, i) => v + b[i]);
const mul = (a, s) => a.map(v => v * s);
const unit = a => mul(a, 1 / Math.hypot(...a));
const cross = (a, b) => [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]];

export function buildLandmark(id, items = []) {
  const positions = [], colors = [], motion = [];
  let bend = () => still;
  function tri(a, b, c, color) {
    const tint = rgb(color);
    for (const p of [a, b, c]) {
      positions.push(...p);
      colors.push(...tint);
      motion.push(...bend(p));
    }
  }
  function quad(a, b, c, d, color) {
    tri(a,b,c,color); tri(a,c,d,color);
  }
  function moving(deform, draw) {
    const previous = bend;
    bend = deform; draw(); bend = previous;
  }
  function box(x, y, z, w, d, h, color) {
    const x0=x-w/2, x1=x+w/2, y0=y-d/2, y1=y+d/2;
    const base=[[x0,y0,z],[x1,y0,z],[x1,y1,z],[x0,y1,z]], top=base.map(p=>[p[0],p[1],z+h]);
    quad(top[0],top[1],top[2],top[3],color);
    quad(base[3],base[2],base[1],base[0],color);
    for (let i=0;i<4;i++) { const j=(i+1)%4; quad(base[i],base[j],top[j],top[i],color); }
  }
  // Tubes join arbitrary endpoints, which keeps limbs, railings and tapered palm trunks consistent.
  function tube(a,b,r0,r1,color,sides=8) {
    const axis=unit(b.map((v,i)=>v-a[i]));
    const u=unit(cross(Math.abs(axis[2])>.9?[0,1,0]:[0,0,1],axis)), v=cross(axis,u);
    function rim(center,r,i) {
      const angle=circle*i/sides;
      return add(center,add(mul(u,r*Math.cos(angle)),mul(v,r*Math.sin(angle))));
    }
    for (let i=0;i<sides;i++) {
      const low=rim(a,r0,i), next=rim(a,r0,i+1), high=rim(b,r1,i), nextHigh=rim(b,r1,i+1);
      if(r0>0) {tri(a,next,low,color);tri(low,next,nextHigh,color);}
      if(r1>0) {tri(low,nextHigh,high,color);tri(b,high,nextHigh,color);}
    }
  }
  function round(x,y,z,h,r0,r1,color,n) {tube([x,y,z],[x,y,z+h],r0,r1,color,n);}
  function oval(x,y,z,rx,ry,rz,color,sides=9) {
    const belt=(i,h)=>[x+rx*Math.cos(circle*i/sides)*Math.cos(h),y+ry*Math.sin(circle*i/sides)*Math.cos(h),z+rz*Math.sin(h)];
    for(let i=0;i<sides;i++) {
      const lo=belt(i,-.46),ln=belt(i+1,-.46),hi=belt(i,.46),hn=belt(i+1,.46);
      tri([x,y,z-rz],ln,lo,color);quad(lo,ln,hn,hi,color);tri(hi,hn,[x,y,z+rz],color);
    }
  }
  // A projecting arched surround and a recessed, shadow-colored doorway.
  function arch(x,y,z,w,h,trim=C.limestone,inside=C.lamp) {
    const r=w/2, spring=z+h-r, band=Math.max(1.2,w*.115);
    box(x,y,z,w,.6,h-r,inside);
    for(let i=0;i<8;i++) {
      const a=i*Math.PI/8, b=(i+1)*Math.PI/8;
      const p=(angle,radius,offset)=>[x+Math.cos(angle)*radius,y+offset,spring+Math.sin(angle)*radius];
      tri([x,y+.34,spring],p(b,r,.34),p(a,r,.34),inside);
      quad(p(a,r,.85),p(b,r,.85),p(b,r+band,.85),p(a,r+band,.85),trim);
    }
    for(const side of [-1,1]) box(x+side*(r+band/2),y+.35,z,band,1.2,h-r,trim);
  }
  function palm(x,y,h,angle=0,z=0) {
    const lean=[Math.cos(angle)*h*.10,Math.sin(angle)*h*.10];
    const root=[x,y,z], mid=[x+lean[0]*.17,y+lean[1]*.17,z+h*.52], crown=[x+lean[0],y+lean[1],z+h];
    tube(root,mid,h*.057,h*.047,C.timber,7);tube(mid,crown,h*.047,h*.036,C.reed,7);
    for(let k=1;k<5;k++){
      const t=k/5;
      const p=[x+lean[0]*t*t,y+lean[1]*t*t,z+h*t];
      tube(p,[p[0],p[1],p[2]+h*.035],h*(.058-.019*t),h*(.046-.014*t),C.timber,7);
    }
    moving(p=>[.12*Math.max(0,p[2]-z-h*.5),.025*(p[0]-crown[0]),.02*(p[1]-crown[1])],()=>{
      for(let i=0;i<13;i++) {
        const a=angle+i*2.4, low=i<8, reach=h*(low?.53:.34)*(1+.11*Math.sin(i*3.6));
        const front=[Math.cos(a),Math.sin(a),0], side=[-front[1],front[0],0];
        const tint=[C.green,C.leaf,C.deep,C.sage][i%4];
        const spine=t=>add(crown,add(mul(front,reach*t),[0,0,h*((low?.20:.30)*Math.sin(t*Math.PI*.91)-(low?.18:.015)*t)]));
        for(let s=0;s<5;s++) {
          const t=s/5, next=(s+1)/5, m=spine(t), n=spine(next);
          for(const sign of [-1,1]){
            const edge=t=>add(spine(t),add(mul(side,sign*reach*.11*Math.sin(t*Math.PI)),[0,0,-h*.032*Math.sin(t*Math.PI)]));
            const e0=edge(t),e1=edge(next);
            const blade=add(spine(Math.min(1,t+.22)),add(mul(side,sign*reach*.18*Math.sin((t+.1)*Math.PI)),[0,0,-h*.05]));
            if(sign===1) {quad(m,n,e1,e0,tint);tri(e0,e1,blade,tint);}
            else {quad(n,m,e0,e1,tint);tri(e1,e0,blade,tint);}
          }
        }
      }
      for(const k of [-1,1]) oval(crown[0]+k*h*.05,crown[1],crown[2]-h*.07,h*.043,h*.037,h*.075,C.date,6);
    });
  }
  // A wind tower: a slotted shaft under a small cap, the Gulf's classic roofline.
  function windTower(x,y,z,w,h) {
    box(x,y,z,w,w,h,C.plaster);
    for(const s of [-1,1]) for(const o of [-.25,.25]) {
      box(x+s*(w/2),y+o*w,z+h*.55,.5,w*.14,h*.32,C.lamp);
      box(x+o*w,y+s*(w/2),z+h*.55,w*.14,.5,h*.32,C.lamp);
    }
    box(x,y,z+h,w+1.2,w+1.2,1,C.limestone);box(x,y,z+h+1,w*.5,w*.5,1.2,C.ochre);
  }
  function flag(x,y,z,h,width) {
    round(x,y,z,h,.8,.58,C.dark,6);
    const bottom=z+h-width*.52;
    moving(p=>[0,(p[0]-x)*.18,(p[0]-x)*.04],()=>{
      function stripe(start,end,low,high,color){
        const cloth=(t,v)=>[x+width*t,y+Math.sin(t*5)*width*.10,bottom+width*.52*v-t*width*.055];
        for(let j=0;j<3;j++) {
          const a=start+(end-start)*j/3,b=start+(end-start)*(j+1)/3;
          quad(cloth(a,low),cloth(a,high),cloth(b,high),cloth(b,low),color);
        }
      }
      stripe(0,.25,0,1,'#b94737');stripe(.25,1,2/3,1,'#4d8155');
      stripe(.25,1,1/3,2/3,C.white);stripe(.25,1,0,1/3,'#343d3a');
    });
  }
  function portico(x,y,z,width,depth,height,wood=C.timber) {
    for (const dx of [-1,1]) for (const dy of [-1,1]) box(x+dx*width*.42,y+dy*depth*.40,z,2.2,2.2,height,wood);
    for (const dy of [-1,1]) box(x,y+dy*depth*.40,z+height-1.3,width,2.5,2,wood);
    for (let j=0;j<8;j++) box(x+width*(j-3.5)/8,y,z+height,width*.09,depth+3,2.2,C.reed);
  }
  function crenels(x,y,z,length,alongY=false) {
    const count=Math.round(length/7);
    for(let i=0;i<count;i++) {
      const offset=length*((i+.5)/count-.5);
      const cx=x+(alongY?0:offset),cy=y+(alongY?offset:0);
      box(cx,cy,z,4,4,2,C.ochre);
      round(cx,cy,z+2,3,2.8,.6,C.ochre,4);
    }
  }
  function tower(x,y,h,r) {
    round(x,y,0,h,r,r*.79,C.ochre,16);
    for(const t of [.50,.83,.98]) round(x,y,h*t-.7,1.3,r*(1.03-.21*t),r*(1.03-.21*t),C.plaster,16);
    for(let i=0;i<11;i++) {
      const a=circle*i/11, cx=x+Math.cos(a)*r*.68,cy=y+Math.sin(a)*r*.68;
      round(cx,cy,h,3.8,2.5,.7,C.ochre,5);
      const midRadius=r*.825;
      const p=[x+Math.cos(a)*midRadius,y+Math.sin(a)*midRadius,h*.82];
      round(p[0],p[1],p[2],2.6,1.15,1,C.lamp,5);
    }
  }
  function fort() {
    box(0,0,.1,83,47,1.4,'#cb9d71');
    box(0,-21,0,80,6,21,C.ochre);crenels(0,-21,21,76);
    for(const x of [-37,37]) {
      box(x,0,0,6,46,21,C.ochre);crenels(x,0,21,45,true);
      tower(x,-21,31,8);tower(x,21,42,11.5);
    }
    box(0,21,0,71,7.5,22,C.ochre);crenels(0,21,22,62);
    box(0,23,0,23,8,26,C.plaster);
    arch(0,27.3,0,11,18);
    box(0,27.8,0,7.4,.5,13,C.timber);
    for(const x of [-26,-13,13,26]) box(x,25.3,12,1,.6,4.4,C.lamp);
    for(const x of [-25,0,25]) box(x,-24.2,10,1,.6,5,C.lamp);
    box(0,-21,21,14,7,8,C.plaster);crenels(0,-21,29,12);box(0,-24.6,24,2.2,.5,3.5,C.lamp);
    for(const x of [-23,23]) arch(x,25.1,7,4.4,6.3,C.plaster);
    flag(-3,20,26,15,11);
  }
  function resort() {
    box(0,0,0,104,64,2.2,C.stone);
    box(0,-13,2,92,30,19,C.clay);
    box(-19,-17,21,51,24,13,C.plaster);
    box(-19,-17,34,54,26,2.2,C.limestone);
    portico(-21,-18,36,39,19,7);
    for(const x of [-37,-26,-15,-4]) arch(x,-4.8,22,6.3,8.6,C.clay);
    for(const x of [-41,-23,-5,13,31]) arch(x,2.1,3,10,13);
    for(const x of [-43,42]) {
      box(x,7,2,15,43,14,C.plaster);box(x,7,16,17,45,2,C.limestone);
      for(const dx of [-3.7,3.7]) arch(x+dx,28.8,4,3.1,7.5,C.ochre);
    }
    box(32,-17,21,23,23,19,C.plaster);box(32,-17,40,26,26,2.2,C.limestone);
    for (const x of [26,37]) arch(x,-5.1,26,4.8,9,C.ochre);
    box(1,18,2.2,43,18,.7,C.limestone);
    box(1,18,3,39,14,.8,C.aqua);
    windTower(-40,-9,21,6,9);windTower(14,-17,21,6,8);
    for(let i=0;i<11;i++) box(-19+(i-5)*4.6,-30,34,3,1,1.8,C.limestone);
    for(const x of [-43,42]) oval(x,7,18,4,4,3,C.copper,8);
    for(const x of [-2,13,21]) box(x,-27.8,24,2,.5,5,C.lamp);
    palm(28,21,27,.6,2);palm(-27,17,23,1.9,2);
  }
  function museum() {
    box(0,-5,0,83,43,19,'#eee2c9');
    box(0,-5,19,85,45,2,C.limestone);
    for(const x of [-34,-19,-4,11,26]) box(x,-24,21,7,3,3,C.limestone);
    box(4,-5,21,26,23,20,'#f0e3c9');
    box(4,-5,41,30,26,3,'#dbcbb0');box(4,-5,44,27.5,24,2,C.white);
    for(const x of [-3.5,4,11.5]) {
      arch(x,6.9,24,4.1,10,C.limestone,'#6c5546');
      arch(x,6.9,35,4.1,4.2,C.limestone,'#8b7560');
    }
    arch(4,16.9,0,11.2,16,C.white);
    for(const x of [-31,22,32]) arch(x,16.9,5,4.4,8.5,C.white,C.timber);
    for(let i=0;i<10;i++) box(-6-i*2.8,21.8,0,2.9,9,2+(9-i)*1.95,C.plaster);
    tube([-32,26.3,6],[-5.4,26.3,24],.7,.7,C.dark,5);
    for(let i=0;i<6;i++) box(-32+i*5.2,26.2,2+i*3.5,.7,.7,4.7,C.dark);
    windTower(-33,-18,21,6,10);windTower(33,-18,21,6,8);
    for(let i=0;i<14;i++) box(-37+i*6.2,-26.3,21,3,.8,1.6,C.limestone);
    for(const x of [-20,-10]) box(x,16.9,6,3.4,.5,6,C.lamp);
    palm(38,20,23,-.7);
  }
  function oasis() {
    oval(-2,2,1.6,40,22,3.6,'#8b9d60',14);
    oval(10,12,4,20,7,1.3,C.aqua,12);oval(8,11,5.2,12,3.6,.5,'#8fd3c8',10);
    for(const [x,y,h] of [[-6,9,9],[-1,8,11],[26,14,8],[28,11,10],[17,5,8],[3,18,9],[13,19,8]])
      tube([x,y,3.5],[x+.8,y,3.5+h],.35,.15,C.sage,4);
    for(const [x,y,c] of [[-24,-8,C.sage],[10,-14,C.green],[-8,-14,C.leaf],[17,-2,C.deep],[-34,13,C.green]]) oval(x,y,4,4.2,3.6,2.2,c,7);
    for(const [x,y,h,a] of [[-31,3,30,2.3],[-18,-9,44,1.2],[1,-6,54,-.8],[23,-12,35,2.4],[31,4,39,.4],[-17,11,32,-2.6]]) palm(x,y,h,a,2);
  }
  function souq() {
    box(-5,-2,0,73,44,1.8,C.stone);box(-5,-9,1.8,63,27,24,C.plaster);
    box(-5,-9,25.8,66,30,2.5,C.limestone);
    for(const x of [-23,-3,17]) arch(x,4.8,2,12,15,C.ochre);
    box(-5,5,20,56,1.2,3.5,C.timber);
    for(const x of [-31,23]) box(x,22,1.8,1.8,1.8,14.5,C.timber);
    moving(p=>[0,Math.max(0,p[1]-4)*.045,Math.max(0,p[1]-4)*.12],()=>{
      for(let i=0;i<10;i++) {
        const x0=-35+i*6,x1=x0+6,col=i%2?C.white:C.teal;
        quad([x0,4.5,21],[x1,4.5,21],[x1,23,16.5],[x0,23,16.5],col);
        quad([x0,23,13.5],[x0,23,16.5],[x1,23,16.5],[x1,23,13.5],col);
      }
    });
    for(const x of [-23,-8,7]) {
      box(x,17,2,12,8,6,C.timber);box(x,17,8,11,7,.8,C.reed);
      for(const dx of [-3,0,3]) oval(x+dx,17,9.2,2.1,2.5,1.7,x<0?C.date:C.ochre,5);
    }
    box(-5,23.4,12.4,66,.5,.8,C.rust);
    box(-5,5.3,22,18,.6,3,C.white);box(-5,5.65,22.6,14,.3,1.8,C.date);
    palm(34,-7,33,1.1);
  }
  function cafe(){
    box(0,1,0,88,49,2.1,C.stone);box(-6,-12,2,65,22,16,C.copper);
    box(-6,-12,18,69,25,2.4,C.limestone);
    for(const x of [-26,-6,14]) arch(x,-.7,2,10.2,11.3,C.plaster);
    portico(-20,10,2,34,22,16);
    for(const x of [7,29]) {
      const y=x===7?9:17;
      round(x,y,2,5,1.5,1.5,C.timber);round(x,y,7,1,6.2,6.2,C.limestone,10);
      for(const sign of [-1,1]) box(x+sign*6.2,y,2,4,5,3.5,C.timber);
      round(x,y,8,8,.75,.75,C.timber);
      moving(p=>[0,.16*(p[2]-16),.13*(p[0]-x)],()=>{
        const cap=[x,y,20];
        for(let i=0;i<8;i++) {
          const a=circle*i/8,b=circle*(i+1)/8;
          tri([x+Math.cos(a)*9.8,y+Math.sin(a)*9.8,16],[x+Math.cos(b)*9.8,y+Math.sin(b)*9.8,16],cap,i%2?C.white:C.rust);
        }
      });
    }
    for(const x of [7,29]) {const y=x===7?9:17;round(x,y,20,3.5,.3,.3,C.dark,4);oval(x,y,24,1,1,1,C.ochre,5);}
    for(const x of [-30,-6,18]) box(x,-24.6,8,3.2,.5,5,C.lamp);
    box(-6,-12,20.4,70,1,1.6,C.ochre);
    palm(37,-15,35,.4);
  }
  function island() {
    oval(-4,1,1.7,45,25,4.8,'#b7aa71',14);
    const trunk=[-24,-5,26];
    tube([-25,-6,2],trunk,3,1.9,C.timber,7);
    for(const [dx,dy,dz] of [[-11,2,5],[8,5,7],[3,-8,9]]) {
      const end=add(trunk,[dx,dy,dz]);tube([-24,-5,17],end,1.8,1,C.timber,6);
      oval(...end,14,11,5.5,dy>0?C.green:C.sage,9);
    }
    function oryx(x,y,scale){
      const p=(dx,dy,z)=>[x+dx*scale,y+dy*scale,3+z*scale];
      const shape=(dx,dy,z,rx,ry,rz,col)=>oval(...p(dx,dy,z),rx*scale,ry*scale,rz*scale,col,8);
      shape(0,0,12,11,4.8,5.4,C.white);
      for(const dx of [-6,6]) for(const dy of [-2.7,2.7]){
        tube(p(dx,dy,9),p(dx+1.4,dy,.6),1.45*scale,.8*scale,C.dark,5);
      }
      tube(p(-9.5,0,14),p(-12,0,8),.7*scale,.4*scale,C.dark,5);
      moving(v=>[0,Math.max(0,v[2]-3-11*scale)*.095,0],()=>{
        tube(p(6,0,12),p(11.5,0,21),3.7*scale,2.5*scale,C.white,8);
        shape(13.5,0,20.7,4.2,2.7,2.7,C.white);shape(16.4,0,19.7,1.7,2,1.5,C.dark);
        for(const side of [-1,1]) {
          tube(p(10.7,side*1.4,22.3),p(5,side*3,35),.86*scale,.15*scale,C.dark,6);
          tube(p(11.8,side*1.5,22.4),p(11,side*5.1,24.8),1.35*scale,.2*scale,C.plaster,5);
        }
      });
    }
    for(const [x,y,s,c] of [[-33,10,1,C.sage],[-26,15,.8,C.green],[28,-14,1.1,C.green],[34,6,.8,C.sage],[0,-17,.9,C.leaf]]) {
      tube([x,y,2.5],[x,y,2.5+4*s],.55*s,.4*s,C.timber,5);oval(x,y,8*s,5*s,4.4*s,2.6*s,c,8);
    }
    oval(-8,14,3.5,5,3,2,C.stone,6);oval(15,-9,3.4,3.4,2.6,1.6,C.stone,6);
    oryx(11,9,1.05);oryx(22,-5,.70);
  }
  function boardwalk() {
    oval(0,0,.8,52,28,2.8,'#70aaa0',16);
    for(const [x,y,s] of [[-36,-7,9],[-24,-14,8],[-8,4,7],[5,15,8],[19,-13,10],[35,-7,8],[-26,14,6],[30,10,6]]) {
      round(x,y,1,s,1.5,1,C.timber,5);
      moving(p=>[Math.max(0,p[2]-4)*.10,.25,0],()=>{
        for(const [dx,dy,h] of [[-.45,0,0],[.45,.10,.12],[0,-.4,.36]]) oval(x+dx*s,y+dy*s,s+h*s,s*.70,s*.65,s*.58,h>.3?C.sage:C.green,8);
      });
    }
    const path=[[-47,4],[-24,-2],[1,-6],[10,-6],[21,12],[42,16]];
    for(let i=1;i<path.length;i++) {
      const [a,b]=[path[i-1],path[i]], dx=b[0]-a[0],dy=b[1]-a[1],length=Math.hypot(dx,dy);
      const nx=-dy/length,ny=dx/length;
      const at=(t,off,z)=>[a[0]+dx*t+nx*off,a[1]+dy*t+ny*off,z];
      const n=Math.ceil(length/2.7);
      for(let j=0;j<n;j++) quad(at(j/n,-4,12),at((j+1)/n-.006,-4,12),at((j+1)/n-.006,4,12),at(j/n,4,12),j%2?C.reed:C.timber);
      for(const side of [-3.7,3.7]) {
        tube(at(0,side,16),at(1,side,16),.62,.62,C.limestone,5);
        for(const t of [0,.5,1]) tube(at(t,side,1.5),at(t,side,16),.65,.65,C.timber,5);
      }
    }
    for(const [x,y,s] of [[-44,12,5],[14,-18,6],[-12,-22,5],[44,-1,5]]) {
      round(x,y,1,s,1.2,.9,C.timber,5);oval(x,y,s+.8,s*.7,s*.65,s*.5,C.green,7);
    }
    for(const [x,y] of [[-24,-2],[1,-6],[21,12]]) {tube([x,y+3.7,16],[x,y+3.7,21],.35,.3,C.dark,4);oval(x,y+3.7,21.8,1,1,1.3,'#f0c36a',5);}
    box(39,16,11,13,13,1.2,C.timber);portico(39,16,12,15,15,12);
  }
  function dune() {
    // The asymmetric slip face falls steeply from a sinuous crested ridge.
    const length=130, cols=25, steps=9;
    function surface(i,j,front) {
      const f=i/cols, t=j/steps, a=f*Math.PI, envelope=Math.pow(Math.max(0,Math.sin(a)),.70);
      const ridgeY=-7+12*Math.sin(f*4.8)-5*Math.cos(f*6.3);
      const shoulder=front?32:52;
      return [(f-.5)*length+6*t*t*Math.sin(a*2),
        ridgeY+(front?1:-1)*shoulder*t*(.30+.70*envelope),
        .35+53*envelope*(front?Math.pow(1-t,1.17):Math.cos(t*Math.PI/2)**1.35)];
    }
    for(let i=0;i<cols;i++) for(let j=0;j<steps;j++) for(const front of [false,true]) {
      const a=surface(i,j,front),b=surface(i+1,j,front),c=surface(i+1,j+1,front),d=surface(i,j+1,front);
      const shade=front?(j>5?'#dd9857':'#e3a15e'):(j>5?'#e6b273':'#edbd7f'); // smooth bands, no per-cell checkering
      if(front) quad(a,b,c,d,shade);else quad(d,c,b,a,shade);
    }
    for(const offset of [-.11,.11]) {
      const track=(j,w)=>{
        const p=surface(7+offset+w+Math.sin(j*.52)*.9,j,true);p[2]+=.25;return p;
      };
      for(let j=2;j<9;j+=.25) quad(track(j,0),track(j,.08),track(j+.25,.08),track(j+.25,0),'#c38c52');
    }
    const foot=surface(7,9,true), [vx,vy]=foot;
    box(vx,vy+4,.9,7.5,4.1,2.2,C.white);
    box(vx-.8,vy+4,3.1,4.4,3.6,1.6,C.teal);box(vx-.8,vy+4,4.7,4.9,3.9,.5,C.white);
    for(const side of [-1,1]) for(const dx of [-2.3,2.3]) {
      tube([vx+dx,vy+4+side*1.75,1.35],[vx+dx,vy+4+side*2.3,1.35],1.15,1.15,C.dark,8);
    }
    const i=15, crest=surface(i,0,true);
    flag(crest[0],crest[1],crest[2]-.5,10,8);
  }
  // Small props scattered across the region; items carry world positions.
  function ghaf(x,y,z,s) {
    tube([x,y,z],[x,y,z+5*s],.7*s,.45*s,C.timber,5);
    moving(p=>[.08*(p[2]-z),0,0],()=>{
      oval(x,y,z+7*s,5.5*s,5*s,3*s,C.sage,7);oval(x+1.5*s,y-1*s,z+9*s,3.5*s,3.3*s,2.4*s,C.green,6);
    });
  }
  function camel(x,y,z,a,s) {
    const f=[Math.cos(a),Math.sin(a)],side=[-f[1],f[0]];
    const p=(u,v,h)=>[x+f[0]*u*s+side[0]*v*s,y+f[1]*u*s+side[1]*v*s,z+h*s];
    const hide='#b98552';
    for(const u of [-3,3]) for(const v of [-1.1,1.1]) tube(p(u,v,0),p(u,v,6),.55*s,.6*s,'#8f6238',5);
    oval(...p(0,0,7.5),5*s,2.6*s,2.4*s,hide,8);oval(...p(-.3,0,9.6),2.5*s,1.8*s,2*s,'#c99460',7);
    oval(...p(-.3,0,7.2),4.6*s,2.75*s,.9*s,C.rust,7);
    moving(q=>[0,0,.35*Math.max(0,q[2]-z-8*s)],()=>{
      tube(p(4,0,8.5),p(6.5,0,13),1.1*s,.8*s,hide,6);oval(...p(7.6,0,13.2),1.8*s,1*s,1.1*s,hide,6);
    });
  }
  function dhow(x,y,z,a,s) {
    const f=[Math.cos(a),Math.sin(a)],side=[-f[1],f[0]];
    const p=(u,v,h)=>[x+f[0]*u*s+side[0]*v*s,y+f[1]*u*s+side[1]*v*s,z+h*s];
    moving(q=>[0,0,1.6+.04*(q[2]-z)],()=>{
      const deck=[p(-7,-2.3,2),p(6,-2.6,2),p(10,0,3),p(6,2.6,2),p(-7,2.3,2)];
      const keel=[p(-6,0,-.6),p(6,0,-.8)];
      for(let i=0;i<5;i++) tri(deck[i],deck[(i+1)%5],i<2||i>3?keel[0]:keel[1],C.timber);
      tri(deck[0],deck[2],deck[1],C.reed);tri(deck[0],deck[3],deck[2],C.reed);tri(deck[0],deck[4],deck[3],C.reed);
      tube(p(1,0,2),p(1,0,15),.35*s,.25*s,C.dark,4);
      tri(p(1,.2,15.5),p(-6,.2,3.5),p(7,.2,4),C.white);tri(p(7,.2,4),p(-6,.2,3.5),p(1,.2,15.5),C.white);
    });
  }
  function house(x,y,z,s,tint) {
    const w=(6+3*Math.abs(Math.sin(x)))*s,d=(5+3*Math.abs(Math.cos(y)))*s,h=(5+4*Math.abs(Math.sin(x*y)))*s;
    box(x,y,z-2,w,d,h+2,tint);box(x,y,z+h,w+.8*s,d+.8*s,.9*s,C.limestone);
    box(x,y+d/2,z+h*.35,w*.3,.5,h*.35,C.lamp);
  }
  // A saker falcon, nose along +x. Wing tips carry the motion, so one flap value beats both wings.
  function falcon() {
    const up=(a,b,c,col)=>(b[0]-a[0])*(c[1]-a[1])>(b[1]-a[1])*(c[0]-a[0])?tri(a,b,c,col):tri(a,c,b,col);
    oval(0,0,0,6.5,2.2,2,'#6b5442',7);oval(6,0,.9,2.3,1.9,1.9,'#4f3d31',6);
    up([7.8,-.5,.8],[10,0,.3],[7.8,.5,.8],C.ochre);
    up([-5,0,.2],[-11.5,-3.2,0],[-11.5,3.2,0],'#5a4637');
    moving(p=>[0,0,Math.abs(p[1])*.55],()=>{
      for(const s of [-1,1]){
        const front=[2.6,s*1.6,.9],back=[-2.6,s*1.6,.9],midFront=[2.4,s*9,1.6],midBack=[-4.4,s*9,1.4],tip=[-2.5,s*17,1.9];
        up(front,midFront,back,'#7d6550');up(back,midFront,midBack,'#7d6550');up(midFront,tip,midBack,'#3f3128');
      }
    });
  }
  const props={palm:(it)=>palm(it.x,it.y,16*it.s,it.a,it.z-1),ghaf:it=>ghaf(it.x,it.y,it.z,it.s),
    camel:it=>camel(it.x,it.y,it.z,it.a,it.s),dhow:it=>dhow(it.x,it.y,it.z,it.a,it.s),
    house:it=>house(it.x,it.y,it.z,it.s,[C.white,C.limestone,C.plaster,'#e9dcc4'][Math.abs(Math.round(it.x*7))%4])};
  const models={
    scenery:()=>{for(const it of items)props[it.kind](it);},
    'liwa-oasis':oasis,'moreeb-dune':dune,'sir-bani-yas':island,'qasr-al-sarab':resort,
    'delma-museum':museum,falcon,'mamsha-al-mugheirah':boardwalk,'liwa-dates':souq,'al-meel-fort':fort,'dhafeer-fort':fort,'mezairaa-fort':fort,'jamr':cafe
  };
  if(!Object.hasOwn(models,id)) throw new Error('Unknown 3D landmark: '+id);
  models[id]();
  return {positions:new Float32Array(positions),colors:new Float32Array(colors),motion:new Float32Array(motion)};
}
