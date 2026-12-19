import { buildLandmark } from './landmarks.js?v=10';

export const WORLD_WIDTH=4096, WORLD_HEIGHT=3584, COLS=321, ROWS=281;
// Unit vectors toward the light. DAY matches the hillshade baked into desert-world.webp.
const DAY=[-.63,-.58,.52], GOLDEN=[-.846,.394,.358], MOON=[-.45,-.35,.82];
const stride=18;
const vertex=`
  attribute vec3 point, normal, color, motion, floorShadow, duskShadow;
  uniform vec2 viewport, orbit;
  uniform vec3 center;
  uniform vec4 camera;
  uniform vec3 base, sun, lamps[5];
  uniform float mode, active, movement, breathe, modelScale, dune, time, dusk, night, spin, ambient, flap;
  varying vec2 uv;
  varying float far, glow;
  varying vec3 pigment;
  varying vec4 terrain;
  void main(){
    vec3 p=point;
    terrain=vec4(normal,point.z);
    glow=0.0;
    if(mode<0.5){
      if(dusk+night>0.0) for(int i=0;i<5;i++){
        vec2 delta=(p.xy-lamps[i].xy)*lamps[i].z;
        glow+=max(0.,1.-dot(delta,delta))*sign(lamps[i].z);
      }
    }else{
      if(mode>1.5){
        // Shadows swing and stretch as the sun sets.
        p=mix(floorShadow,duskShadow,dusk);
      }else{
        float turn=spin-0.065*movement;
        mat2 r=mat2(cos(turn),sin(turn),-sin(turn),cos(turn));
        // Idle sway keeps palms and flags alive; hover adds the full breathing motion; birds flap.
        p+=motion*(breathe*movement+ambient*sin(time*.0017+(base.x+point.x+point.y)*.05)*(1.0-movement)+flap);
        p.xy=r*p.xy;
        p=base + p*modelScale*(1.0+0.095*movement);
        p.z+=5.0*movement;
        vec3 n=vec3(r*normal.xy,normal.z);
        float light=max(dot(n,sun),0.0);
        float shade=0.73+0.41*light+0.09*n.z;
        float contact=smoothstep(0.0,17.0,point.z);
        pigment=color*shade*mix(0.79,1.0,contact)+light*dusk*vec3(.09,.025,-.03)+active*vec3(.065,.045,.014);
        if(dune>.5 && color.r>.87 && color.g>.60 && color.b<.53){
          float ridge=smoothstep(5.,52.,point.z);
          pigment=mix(vec3(.68,.39,.23),vec3(1.,.86,.61),clamp(.39+.56*dot(n,sun)+.15*ridge,0.,1.));
          pigment+=vec3(.04,.024,.012)*active;
        }
        // Windows and doorways share one color; light them from dusk into the night.
        float lamp=1.0-step(.006,distance(color,vec3(.3098,.2314,.2)));
        glow=lamp*clamp(night+.25*dusk,0.,1.);
      }
    }
    vec2 delta=(p.xy-center.xy)*camera.x;
    vec2 rotated=vec2(dot(delta,orbit),dot(delta,vec2(-orbit.y,orbit.x)));
    float up=(p.z-center.z)*camera.x;
    float w=1.0-(rotated.y*camera.y+up*camera.z)/camera.w;
    vec2 screen=vec2(rotated.x, -rotated.y*camera.z+up*camera.y);
    gl_Position=vec4(2.0*screen/viewport,w-1.0,w);
    far=w;
    uv=p.xy/vec2(4096.0,3584.0);
  }`;
const fragment=`
  #ifdef GL_FRAGMENT_PRECISION_HIGH
    precision highp float;
  #else
    precision mediump float;
  #endif
  varying vec2 uv;
  varying vec3 pigment;
  varying vec4 terrain;
  varying float far, glow;
  uniform sampler2D ground;
  uniform vec3 sun;
  uniform float mode, sceneScale, time, dusk, night, dune;
  float hash(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}
  float noise(vec2 q){
    vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);
    return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);
  }
  // Golden-hour and moonlight grades plus distance haze, shared by land and models.
  vec3 atmosphere(vec3 c){
    c=mix(c,c*vec3(1.03,.85,.70)+vec3(.035,.016,.055),dusk);
    c=mix(c,c*vec3(.22,.37,.69)+vec3(.015,.028,.066),night);
    vec3 haze=mix(mix(vec3(.93,.95,.90),vec3(.99,.78,.65),dusk),vec3(.13,.22,.38),night);
    return mix(c,haze,smoothstep(1.04,1.32,far)*.35);
  }
  void main(){
    if(mode>1.5){gl_FragColor=vec4(mix(vec3(.24,.17,.115),vec3(.22,.12,.17),dusk),(.29+.07*dusk)*(1.-.65*night));return;}
    if(mode>0.5){
      vec3 model=atmosphere(pigment);
      float wash=(1.-dune)*night*max(.0,pigment.r-.25)*(1.-smoothstep(0.,35.,terrain.w));
      model+=wash*vec3(.64,.28,.045);
      gl_FragColor=vec4(mix(model,vec3(1.,.79,.44),glow),1.0);return;
    }
    vec3 c=texture2D(ground,uv).rgb;
    float t=time*.001;
    vec2 p=uv*vec2(4096.,3584.);
    vec3 n=normalize(terrain.xyz);
    // The illustrated island models have larger footprints than their real coastlines.
    float bank=smoothstep(.7,3.7,terrain.w)*smoothstep(.0,.13,c.b-c.r);
    c=mix(c,vec3(.86,.69,.43)+.22*dot(n,sun),bank);
    float sand=smoothstep(.02,.18,c.r-c.b);
    // Relight the baked hillshade for the current sun (same shade curve the terrain was baked with).
    float baked=clamp((dot(n,vec3(-.63,-.58,.52))+.1)/1.06,0.,1.), lit=clamp((dot(n,sun)+.1)/1.06,0.,1.);
    c+=sand*vec3(.251,.353,.333)*(lit-baked);
    float grain=fract(sin(dot(floor(p*1.6),vec2(27.17,73.51)))*1763.13)-.5;
    float ripples=sin(1.79*p.y+.66*p.x+1.9*sin(.109*p.x+.056*p.y)+.85*sin(.055*p.x-.043*p.y));
    c+=(.015*grain+.011*ripples)*sand*smoothstep(.60,2.6,sceneScale);
    float water=smoothstep(.02,.12,c.b-c.r);
    float gleam=0.;
    if(water>0.){
      c+=water*vec3(-.09,.055,.054);
      float wave=noise(p*vec2(.08,.25)+vec2(t*.55,t*.22))+noise(p*vec2(.21,.53)-vec2(t*.35,-t*.45))-1.;
      c+=water*.045*wave;
      float track=1.-smoothstep(0.,.13,abs(uv.x-.52+.15*(uv.y-.28)));
      gleam=water*pow(max(wave-.18,0.),2.)*(.12+track*(.5+.9*night+.8*dusk));
    }
    float cloud=noise(uv*vec2(7.,6.)+vec2(t*.018,t*.008))*.65+noise(uv*16.+vec2(t*.03,-t*.01))*.35;
    c*=1.-.09*smoothstep(.56,.8,cloud);
    vec3 col=atmosphere(c);
    col+=gleam*mix(vec3(.75,.95,1.),vec3(1.,.72,.35),dusk);
    col+=glow*glow*(night+.22*dusk)*vec3(.55,.22,.02);
    gl_FragColor=vec4(col,1.0);
  }`;

function makeProgram(gl) {
  const program=gl.createProgram();
  for(const [type,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
    const shader=gl.createShader(type);
    gl.shaderSource(shader,source); gl.compileShader(shader);
    if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader));
    gl.attachShader(program,shader); gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
  return program;
}
const mixed=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
export function sunDirection(dusk,night){
  const v=mixed(mixed(DAY,GOLDEN,dusk),MOON,night), length=Math.hypot(...v);
  return v.map(n=>n/length);
}

export function makeRenderer(canvas, heights, textureImage, locations, elevation, scenery = []) {
  const options={alpha:false,antialias:true,stencil:true,powerPreference:'low-power'};
  const gl=canvas.getContext('webgl2',options)||canvas.getContext('webgl',options);
  if(!gl || Math.max(textureImage.naturalWidth,textureImage.naturalHeight)>gl.getParameter(gl.MAX_TEXTURE_SIZE))return null;
  const program=makeProgram(gl);
  const names=['point','normal','color','motion','floorShadow','duskShadow'];
  const attribute=Object.fromEntries(names.map(name=>[name,gl.getAttribLocation(program,name)]));
  const u=Object.fromEntries(['center','viewport','orbit','camera','base','sun','mode','active','movement','breathe','modelScale','ground','sceneScale','dune','time','dusk','night','spin','ambient','flap','lamps'].map(name=>[name,gl.getUniformLocation(program,name)]));
  gl.useProgram(program);
  const buffers=[];
  const buffer=(target,data)=>{
    const b=gl.createBuffer();buffers.push(b);gl.bindBuffer(target,b);gl.bufferData(target,data,gl.STATIC_DRAW);return b;
  };
  const land=[], cellX=WORLD_WIDTH/(COLS-1), cellY=WORLD_HEIGHT/(ROWS-1);
  const height=(i,j)=>heights[Math.min(ROWS-1,Math.max(0,j))*COLS+Math.min(COLS-1,Math.max(0,i))];
  for(let first=0;first<ROWS-1;first+=140){
    const count=Math.min(141,ROWS-first), vertices=new Float32Array(COLS*count*3), normals=new Float32Array(COLS*count*3);
    const indices=new Uint16Array((COLS-1)*(count-1)*6);
    let n=0;
    for(let j=0;j<count;j++)for(let i=0;i<COLS;i++){
      const k=j*COLS+i, row=first+j;
      vertices.set([i*cellX,row*cellY,heights[row*COLS+i]],k*3);
      const hx=(height(i+1,row)-height(i-1,row))/(2*cellX), hy=(height(i,row+1)-height(i,row-1))/(2*cellY), len=Math.hypot(hx,hy,1);
      normals.set([-hx/len,-hy/len,1/len],k*3);
      if(j+1<count && i+1<COLS){indices.set([k,k+COLS,k+1,k+1,k+COLS,k+COLS+1],n);n+=6;}
    }
    land.push({points:buffer(gl.ARRAY_BUFFER,vertices),normals:buffer(gl.ARRAY_BUFFER,normals),indices:buffer(gl.ELEMENT_ARRAY_BUFFER,indices),count:indices.length});
  }
  const texture=gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D,texture);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,textureImage);
  // WebGL2 can mipmap the non-power-of-two texture, which keeps far dunes crisp instead of shimmering.
  const mipmapped=typeof WebGL2RenderingContext!=='undefined' && gl instanceof WebGL2RenderingContext;
  if(mipmapped) gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,mipmapped?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  const anisotropic=gl.getExtension('EXT_texture_filter_anisotropic');
  if(anisotropic) gl.texParameterf(gl.TEXTURE_2D,anisotropic.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(8,gl.getParameter(anisotropic.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
  // Follow the ray from a vertex away from the light until it meets the dunes.
  const shadow=(x,y,z,[lx,ly,lz])=>{
    let h=Math.max(0,z-elevation(x,y)),sx,sy;
    for(let t=0;t<2;t++){sx=x-h*lx/lz;sy=y-h*ly/lz;h=Math.max(0,z-elevation(sx,sy));}
    return [sx,sy,elevation(sx,sy)+.45];
  };
  const mesh=(loc,{positions,colors,motion})=>{
    const data=new Float32Array(positions.length/3*stride);
    const base=[loc.x,loc.y,loc.id==='scenery'?0:elevation(loc.x,loc.y)];
    const bounds=[Infinity,Infinity,Infinity,-Infinity,-Infinity,-Infinity];
    for(let f=0;f<positions.length;f+=9){
      const ax=positions[f+3]-positions[f],ay=positions[f+4]-positions[f+1],az=positions[f+5]-positions[f+2];
      const bx=positions[f+6]-positions[f],by=positions[f+7]-positions[f+1],bz=positions[f+8]-positions[f+2];
      const normal=[ay*bz-az*by,az*bx-ax*bz,ax*by-ay*bx],len=Math.hypot(...normal)||1;
      for(let v=0;v<3;v++){
        const i=f+3*v, index=i/3*stride;
        for(let a=0;a<3;a++){bounds[a]=Math.min(bounds[a],positions[i+a]);bounds[a+3]=Math.max(bounds[a+3],positions[i+a]);}
        data.set(positions.subarray(i,i+3),index);
        data.set(normal.map(n=>n/len),index+3);data.set(colors.subarray(i,i+3),index+6);
        if(motion)data.set(motion.subarray(i,i+3),index+9);
        const x=base[0]+positions[i]*loc.size,y=base[1]+positions[i+1]*loc.size,z=base[2]+positions[i+2]*loc.size;
        data.set(shadow(x,y,z,DAY),index+12);data.set(shadow(x,y,z,GOLDEN),index+15);
      }
    }
    return {...loc,base,bounds,positions,motion,count:positions.length/3,buffer:buffer(gl.ARRAY_BUFFER,data),active:0,movement:0,breathe:0,visible:true};
  };
  const objects=locations.map(loc=>mesh(loc,buildLandmark(loc.id)));
  const lamps=objects.filter(o=>['delma-museum','liwa-dates','al-meel-fort','jamr','qasr-al-sarab'].includes(o.id));
  const props=scenery.length?mesh({id:'scenery',x:0,y:0,size:1},buildLandmark('scenery',scenery)):null;
  const falcon=mesh({id:'falcon',x:0,y:0,size:1},buildLandmark('falcon'));
  // Falcons circle above a few landmarks: [landmark, radius, height above ground, turn rate].
  const flights=[['liwa-oasis',170,115,1],['liwa-oasis',115,85,-1.3],['sir-bani-yas',140,80,1.1],['al-meel-fort',230,135,-.8],['qasr-al-sarab',150,105,.9]]
    .map(([id,r,lift,speed],i)=>{const c=locations.find(l=>l.id===id);return c&&{x:c.x,y:c.y,z:elevation(c.x,c.y)+lift,r,speed,phase:i*1.7};})
    .filter(Boolean);
  const bindObject=obj=>{
    gl.bindBuffer(gl.ARRAY_BUFFER,obj.buffer);
    for(const [i,name] of names.entries()){
      gl.enableVertexAttribArray(attribute[name]);gl.vertexAttribPointer(attribute[name],3,gl.FLOAT,false,stride*4,i*12);
    }
  };
  const model=(obj,active,movement,breathe,base,scale,spin=0,ambient=.3,flap=0,dune=0)=>{
    gl.uniform1f(u.active,active);gl.uniform1f(u.movement,movement);gl.uniform1f(u.breathe,breathe);
    gl.uniform3fv(u.base,base);gl.uniform1f(u.modelScale,scale);gl.uniform1f(u.spin,spin);
    gl.uniform1f(u.ambient,ambient);gl.uniform1f(u.flap,flap);gl.uniform1f(u.dune,dune);
    bindObject(obj);gl.drawArrays(gl.TRIANGLES,0,obj.count);
  };
  gl.enable(gl.DEPTH_TEST);
  let last=0;
  return {
    objects,
    draw(s,width,height,scale,distance,time,highlight,reduced,dusk,night){
      gl.viewport(0,0,canvas.width,canvas.height);
      gl.clearColor(...mixed(mixed([.45,.68,.65],[.85,.63,.5],dusk),[.06,.09,.15],night),1);
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT|gl.STENCIL_BUFFER_BIT);
      gl.uniform3f(u.center,s.x,s.y,s.z);gl.uniform2f(u.viewport,width,height);
      gl.uniform2f(u.orbit,Math.cos(s.bearing),Math.sin(s.bearing));
      gl.uniform4f(u.camera,scale,Math.sin(s.pitch),Math.cos(s.pitch),distance);
      gl.uniform1f(u.sceneScale,scale);gl.uniform1f(u.mode,0);
      gl.uniform1f(u.time,reduced?0:time);gl.uniform1f(u.dusk,dusk);gl.uniform1f(u.night,night);
      gl.uniform3fv(u.sun,sunDirection(dusk,night));
      if(dusk+night>0)gl.uniform3fv(u.lamps,lamps.flatMap(o=>[o.x,o.y+24*o.size,o.visible?1/(86*o.size):0]));
      for(const name of ['color','motion','floorShadow','duskShadow'])gl.disableVertexAttribArray(attribute[name]);
      gl.enableVertexAttribArray(attribute.point);gl.enableVertexAttribArray(attribute.normal);
      for(const part of land){
        gl.bindBuffer(gl.ARRAY_BUFFER,part.points);gl.vertexAttribPointer(attribute.point,3,gl.FLOAT,false,0,0);
        gl.bindBuffer(gl.ARRAY_BUFFER,part.normals);gl.vertexAttribPointer(attribute.normal,3,gl.FLOAT,false,0,0);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,part.indices);
        gl.drawElements(gl.TRIANGLES,part.count,gl.UNSIGNED_SHORT,0);
      }
      const dt=Math.min(120,Math.max(1,time-last));last=time;
      let animating=false;
      gl.uniform1f(u.mode,2);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
      gl.enable(gl.STENCIL_TEST);gl.stencilFunc(gl.EQUAL,0,0xff);gl.stencilOp(gl.KEEP,gl.KEEP,gl.INCR);
      gl.depthMask(false);
      for(const obj of props?[...objects,props]:objects){
        if(!obj.visible)continue;
        bindObject(obj);gl.drawArrays(gl.TRIANGLES,0,obj.count);
      }
      gl.disable(gl.STENCIL_TEST);gl.disable(gl.BLEND);gl.depthMask(true);gl.uniform1f(u.mode,1);
      for(const obj of objects){
        if(!obj.visible)continue;
        const target=Number(obj.id===highlight);
        obj.active=reduced?target:obj.active+(target-obj.active)*(1-Math.exp(-dt/105));
        if(Math.abs(obj.active-target)<.003)obj.active=target;
        obj.movement=reduced?0:obj.active;obj.breathe=.58+.42*Math.sin(time*.0035);
        animating ||= !reduced&&(obj.active!==target || target===1);
        model(obj,obj.active,obj.movement,obj.breathe,obj.base,obj.size,0,.3,0,obj.id==='moreeb-dune'?1:0);
      }
      if(props) model(props,0,0,0,[0,0,0],1);
      if(!reduced) for(const b of flights){
        const a=b.phase+time*.00022*b.speed, burst=Math.max(0,Math.sin(time*.0006+b.phase))**2;
        model(falcon,0,0,0,[b.x+Math.cos(a)*b.r,b.y+Math.sin(a)*b.r,b.z+6*Math.sin(a*3)],.8,
          a+Math.sign(b.speed)*Math.PI/2,0,.18+.82*burst*Math.sin(time*.012+b.phase));
      }
      return animating||!reduced;
    },
    dispose(){for(const b of buffers)gl.deleteBuffer(b);gl.deleteTexture(texture);gl.deleteProgram(program);}
  };
}

// A small depth buffer per landmark keeps the same 3D meshes usable without WebGL.
// The terrain underneath stays on the browser's CSS-transformed illustration.
export function softwareModel(loc) {
  const {positions,colors}=buildLandmark(loc.id);
  const bounds=[Infinity,Infinity,Infinity,-Infinity,-Infinity,-Infinity];
  const shades=new Float32Array(positions.length/9);
  for(let i=0;i<positions.length;i+=9) {
    for(let j=0;j<9;j++) {
      const axis=j%3, v=positions[i+j];
      bounds[axis]=Math.min(bounds[axis],v);
      bounds[axis+3]=Math.max(bounds[axis+3],v);
    }
    const x=positions[i+3]-positions[i], y=positions[i+4]-positions[i+1], z=positions[i+5]-positions[i+2];
    const a=positions[i+6]-positions[i], b=positions[i+7]-positions[i+1], c=positions[i+8]-positions[i+2];
    const u=y*c-z*b, v=z*a-x*c, w=x*b-y*a;
    shades[i/9]=.69+.48*Math.abs((u*DAY[0]+v*DAY[1]+w*DAY[2])/(Math.hypot(u,v,w)||1));
  }
  return {...loc,positions,colors,bounds,shades,base:[loc.x,loc.y,0],movement:0,breathe:0,visible:true};
}

export function rasterize(obj, project, box, pixels, depth) {
  const {positions:p,colors,shades,size}=obj;
  const {left,top,width,height,ratio}=box;
  depth.fill(Infinity);
  pixels.fill(0);
  const vertex=i=>{
    const pt=project(obj.x+size*p[i],obj.y+size*p[i+1],size*p[i+2]);
    return [(pt.x-left)*ratio,(pt.y-top)*ratio,pt.w];
  };
  for(let i=0;i<p.length;i+=9) {
    const [x,y,z]=vertex(i),[x1,y1,z1]=vertex(i+3),[x2,y2,z2]=vertex(i+6);
    const ax=x1-x,ay=y1-y,bx=x2-x,by=y2-y;
    const det=ax*by-ay*bx;
    if(Math.abs(det)<.001) continue;
    const x0=Math.max(0,Math.floor(Math.min(x,x1,x2))), xmax=Math.min(width,Math.ceil(Math.max(x,x1,x2)));
    const y0=Math.max(0,Math.floor(Math.min(y,y1,y2))), ymax=Math.min(height,Math.ceil(Math.max(y,y1,y2)));
    const light=255*shades[i/9],r=colors[i]*light,g=colors[i+1]*light,b=colors[i+2]*light;
    for(let j=y0;j<ymax;j++) for(let k=x0;k<xmax;k++){
      const dx=k+.5-x, dy=j+.5-y, u=(dx*by-dy*bx)/det, v=(ax*dy-ay*dx)/det;
      if(u<0||v<0||u+v>1)continue;
      const at=j*width+k, d=z+(z1-z)*u+(z2-z)*v;
      if(d>=depth[at]) continue;
      depth[at]=d;
      const offset=4*at;
      pixels[offset]=r;pixels[offset+1]=g;pixels[offset+2]=b;pixels[offset+3]=255;
    }
  }
}
