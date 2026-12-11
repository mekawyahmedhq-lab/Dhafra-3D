import { buildLandmark } from './landmarks.js';

export const WORLD_WIDTH=4096, WORLD_HEIGHT=3584, COLS=321, ROWS=281;
const stride=15;
const vertex=`
  attribute vec3 point, normal, color, motion, floorShadow;
  uniform vec2 center, viewport, orbit;
  uniform vec4 camera;
  uniform vec3 base;
  uniform float mode, active, movement, breathe, modelScale, dune, time;
  varying vec2 uv;
  varying float far;
  varying vec3 pigment;
  void main(){
    vec3 p=point;
    if(mode>0.5){
      if(mode>1.5){
        p=floorShadow;
      }else{
        float turn=-0.065*movement;
        vec2 cs=vec2(cos(turn),sin(turn));
        // Idle sway keeps palms and flags alive; hover adds the full breathing motion.
        p+=motion*(breathe*movement+.3*sin(time*.0017+(base.x+point.x+point.y)*.05)*(1.0-movement));
        p.xy=mat2(cs.x,cs.y,-cs.y,cs.x)*p.xy;
        p=base + p*modelScale*(1.0+0.095*movement);
        p.z+=5.0*movement;
        float light=dot(normal,normalize(vec3(-0.63,-0.58,0.52)));
        float shade=0.75+0.31*max(light,0.0)+0.07*normal.z;
        float contact=smoothstep(0.0,17.0,point.z);
        pigment=color*shade*mix(0.91,1.0,contact)+active*vec3(.065,.045,.014);
        if(dune>.5 && color.r>.87 && color.g>.60 && color.b<.53){
          float sun=dot(normal,normalize(vec3(-.65,-.49,.58)));
          float ridge=smoothstep(5.,52.,point.z);
          pigment=mix(vec3(.745,.466,.282),vec3(1.,.847,.608),clamp(.47+.48*sun+.14*ridge,0.,1.));
          pigment+=vec3(.04,.024,.012)*active;
        }
      }
    }
    vec2 delta=(p.xy-center)*camera.x;
    vec2 rotated=vec2(dot(delta,orbit),dot(delta,vec2(-orbit.y,orbit.x)));
    float up=p.z*camera.x;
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
  uniform sampler2D ground;
  uniform float mode, sceneScale, time, dusk;
  varying float far;
  float hash(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}
  float noise(vec2 q){
    vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);
    return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);
  }
  // Warm golden-hour grade plus distance haze, shared by land and models.
  vec3 atmosphere(vec3 c){
    c=mix(c,c*vec3(1.07,.86,.72)+vec3(.035,.01,.025),dusk);
    vec3 haze=mix(vec3(.96,.89,.76),vec3(.99,.78,.60),dusk);
    return mix(c,haze,smoothstep(1.02,1.5,far)*.42);
  }
  void main(){
    if(mode>1.5){gl_FragColor=vec4(.24,.17,.115,.29+.1*dusk);return;}
    if(mode>0.5){gl_FragColor=vec4(atmosphere(pigment),1.0);return;}
    vec3 c=texture2D(ground,uv).rgb;
    float t=time*.001;
    vec2 p=uv*vec2(4096.,3584.);
    float grain=fract(sin(dot(floor(p*1.6),vec2(27.17,73.51)))*1763.13)-.5;
    float ripples=sin(1.79*p.y+.66*p.x+1.9*sin(.109*p.x+.056*p.y)+.85*sin(.055*p.x-.043*p.y));
    float sand=smoothstep(.02,.18,c.r-c.b);
    c+=(.015*grain+.011*ripples)*sand*smoothstep(.60,2.6,sceneScale);
    float water=smoothstep(.02,.12,c.b-c.r);
    float wave=noise(p*.22+vec2(t*.5,t*.22))+noise(p*.55-vec2(t*.35,-t*.45))-1.;
    c+=water*smoothstep(.5,1.6,sceneScale)*(.045*wave+.3*pow(max(wave-.3,0.),2.)*(1.+dusk));
    float cloud=noise(uv*vec2(7.,6.)+vec2(t*.018,t*.008))*.65+noise(uv*16.+vec2(t*.03,-t*.01))*.35;
    c*=1.-.14*smoothstep(.56,.8,cloud);
    gl_FragColor=vec4(atmosphere(c),1.0);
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

export function makeRenderer(canvas, heights, textureImage, locations, elevation, scenery = []) {
  const gl=canvas.getContext('webgl',{alpha:false,antialias:true,stencil:true,powerPreference:'low-power'});
  if(!gl) return null;
  const program=makeProgram(gl);
  const attribute=Object.fromEntries(['point','normal','color','motion','floorShadow'].map(name=>[name,gl.getAttribLocation(program,name)]));
  const u=Object.fromEntries(['center','viewport','orbit','camera','base','mode','active','movement','breathe','modelScale','ground','sceneScale','dune','time','dusk'].map(name=>[name,gl.getUniformLocation(program,name)]));
  gl.useProgram(program);
  const buffers=[];
  const buffer=(target,data)=>{
    const b=gl.createBuffer();buffers.push(b);gl.bindBuffer(target,b);gl.bufferData(target,data,gl.STATIC_DRAW);return b;
  };
  const land=[];
  for(let first=0;first<ROWS-1;first+=140){
    const count=Math.min(141,ROWS-first), vertices=new Float32Array(COLS*count*3);
    const indices=new Uint16Array((COLS-1)*(count-1)*6);
    let n=0;
    for(let j=0;j<count;j++)for(let i=0;i<COLS;i++){
      const k=j*COLS+i;
      vertices.set([i/(COLS-1)*WORLD_WIDTH,(first+j)/(ROWS-1)*WORLD_HEIGHT,heights[(first+j)*COLS+i]],k*3);
      if(j+1<count && i+1<COLS){indices.set([k,k+COLS,k+1,k+1,k+COLS,k+COLS+1],n);n+=6;}
    }
    land.push({points:buffer(gl.ARRAY_BUFFER,vertices),indices:buffer(gl.ELEMENT_ARRAY_BUFFER,indices),count:indices.length});
  }
  const texture=gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D,texture);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,textureImage);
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
        const worldX=base[0]+positions[i]*loc.size,worldY=base[1]+positions[i+1]*loc.size,worldZ=base[2]+positions[i+2]*loc.size;
        let h=Math.max(0,worldZ-elevation(worldX,worldY)),sx,sy;
        for(let t=0;t<2;t++){sx=worldX+h*.63/.52;sy=worldY+h*.58/.52;h=Math.max(0,worldZ-elevation(sx,sy));}
        data.set([sx,sy,elevation(sx,sy)+.45],index+12);
      }
    }
    return {...loc,base,bounds,positions,motion,count:positions.length/3,buffer:buffer(gl.ARRAY_BUFFER,data),active:0,movement:0,breathe:0,visible:true};
  };
  const objects=locations.map(loc=>mesh(loc,buildLandmark(loc.id)));
  const props=scenery.length?mesh({id:'scenery',x:0,y:0,size:1},buildLandmark('scenery',scenery)):null;
  const bindObject=obj=>{
    gl.bindBuffer(gl.ARRAY_BUFFER,obj.buffer);
    for(const [i,name] of ['point','normal','color','motion','floorShadow'].entries()){
      gl.enableVertexAttribArray(attribute[name]);gl.vertexAttribPointer(attribute[name],3,gl.FLOAT,false,stride*4,i*12);
    }
  };
  gl.clearColor(.45,.68,.65,1);gl.enable(gl.DEPTH_TEST);
  let last=0;
  return {
    objects,
    draw(s,width,height,scale,distance,time,highlight,reduced,dusk){
      gl.viewport(0,0,canvas.width,canvas.height);
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT|gl.STENCIL_BUFFER_BIT);
      gl.uniform2f(u.center,s.x,s.y);gl.uniform2f(u.viewport,width,height);
      gl.uniform2f(u.orbit,Math.cos(s.bearing),Math.sin(s.bearing));
      gl.uniform4f(u.camera,scale,Math.sin(s.pitch),Math.cos(s.pitch),distance);
      gl.uniform1f(u.sceneScale,scale);gl.uniform1f(u.mode,0);
      gl.uniform1f(u.time,reduced?0:time);gl.uniform1f(u.dusk,dusk);
      gl.clearColor(.45+.4*dusk,.68-.05*dusk,.65-.15*dusk,1);
      for(const name of ['normal','color','motion','floorShadow'])gl.disableVertexAttribArray(attribute[name]);
      gl.enableVertexAttribArray(attribute.point);
      for(const part of land){
        gl.bindBuffer(gl.ARRAY_BUFFER,part.points);gl.vertexAttribPointer(attribute.point,3,gl.FLOAT,false,0,0);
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
        gl.uniform1f(u.active,obj.active);gl.uniform1f(u.movement,obj.movement);gl.uniform1f(u.breathe,obj.breathe);
        gl.uniform3fv(u.base,obj.base);gl.uniform1f(u.modelScale,obj.size);
        gl.uniform1f(u.dune,obj.id==='moreeb-dune'?1:0);
        bindObject(obj);gl.drawArrays(gl.TRIANGLES,0,obj.count);
      }
      if(props){
        gl.uniform1f(u.active,0);gl.uniform1f(u.movement,0);gl.uniform1f(u.breathe,0);
        gl.uniform3f(u.base,0,0,0);gl.uniform1f(u.modelScale,1);gl.uniform1f(u.dune,0);
        bindObject(props);gl.drawArrays(gl.TRIANGLES,0,props.count);
      }
      return animating||!reduced;
    },
    dispose(){for(const b of buffers)gl.deleteBuffer(b);gl.deleteTexture(texture);gl.deleteProgram(program);}
  };
}
