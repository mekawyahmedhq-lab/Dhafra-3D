// Local mosaic coordinates in Web Mercator at zoom 10.
const W = 4096, H = 3584, COLS = 253, ROWS = 221;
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
const home = { ...mercator(53.38, 23.65), zoom: 1, pitch: .44 };
const dunes = { ...mercator(53.75, 23.06), zoom: 2.15, pitch: .68 };
const coast = { ...mercator(52.8, 24.19), zoom: 1.28, pitch: .52 };

// The same camera projection positions the WebGL mesh and the HTML map pins.
function makeRenderer(canvas, heights, preview) {
  const gl = canvas.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' });
  if (!gl) return null;
  const vertex = `attribute vec3 point;
    uniform vec2 center, viewport;
    uniform vec4 camera;
    varying vec2 uv;
    void main() {
      vec3 local = vec3(point.xy - center, point.z) * camera.x;
      float w = 1.0 - (local.y * camera.y + local.z * camera.z) / camera.w;
      vec2 screen = vec2(local.x, -local.y * camera.z + local.z * camera.y);
      gl_Position = vec4(2.0 * screen / viewport, w - 1.0, w);
      uv = point.xy / vec2(4096.0,3584.0);
    }`;
  const fragment = `#ifdef GL_FRAGMENT_PRECISION_HIGH` + '\nprecision highp float;\n#else\nprecision mediump float;\n#endif\n' + ` varying vec2 uv; uniform sampler2D ground;
    void main() { gl_FragColor = texture2D(ground, uv); }`;
  const program = gl.createProgram();
  for (const [type, code] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, code);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return null;
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  const vertices = new Float32Array(COLS * ROWS * 3);
  const indices = new Uint16Array((COLS - 1) * (ROWS - 1) * 6);
  let offset = 0;
  for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
    const n = y * COLS + x;
    vertices.set([W * x / (COLS - 1), H * y / (ROWS - 1), heights[n]], n * 3);
    if (x + 1 < COLS && y + 1 < ROWS) {
      indices.set([n, n + COLS, n + 1, n + 1, n + COLS, n + COLS + 1], offset);
      offset += 6;
    }
  }
  const points = gl.createBuffer(), triangles = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, points);
  gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, triangles);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);
  const point = gl.getAttribLocation(program, 'point');
  gl.enableVertexAttribArray(point);
  gl.vertexAttribPointer(point, 3, gl.FLOAT, false, 0, 0);
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  const upload = image => {
    if (image.naturalWidth > gl.getParameter(gl.MAX_TEXTURE_SIZE)) return;
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, image);
  };
  upload(preview);
  const uniform = name => gl.getUniformLocation(program, name);
  const center = uniform('center'), camera = uniform('camera'), view = uniform('viewport');
  gl.enable(gl.DEPTH_TEST);
  gl.clearColor(.81, .77, .64, 1);
  return {
    upload,
    draw(state, width, height, scale, distance) {
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniform2f(center, state.x, state.y);
      gl.uniform2f(view, width, height);
      gl.uniform4f(camera, scale, Math.sin(state.pitch), Math.cos(state.pitch), distance);
      gl.drawElements(gl.TRIANGLES, indices.length, gl.UNSIGNED_SHORT, 0);
    },
    dispose() {
      gl.deleteBuffer(points); gl.deleteBuffer(triangles); gl.deleteTexture(texture); gl.deleteProgram(program);
    },
  };
}

export function createMap(container, { onChange = () => {}, onInteract = () => {} } = {}) {
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const state = { ...(motion.matches ? home : dunes) };
  let width = 1, height = 1, scale = 1, base = 1, distance = 1, frame = 0;
  let renderer, grid, animation, destroyed = false, visited = false, tilted = true;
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
  surface.append(image, canvas);
  container.prepend(surface);

  function metrics() {
    scale = base * state.zoom;
    distance = Math.max(width, height) * 1.35;
  }
  function planeOffset(px, py) {
    const dy = py - height / 2;
    const groundY = dy / (Math.cos(state.pitch) + dy * Math.sin(state.pitch) / distance);
    return {
      x: (px - width / 2) * (1 - groundY * Math.sin(state.pitch) / distance) / scale,
      y: groundY / scale,
    };
  }
  function constrain() {
    metrics();
    const nw = planeOffset(0, 0), se = planeOffset(width, height);
    const cover = Math.max(-2 * nw.x / W, (se.y - nw.y) / H) * 1.025;
    if (cover > 1) { state.zoom *= cover; metrics(); }
    const a = planeOffset(0, 0), b = planeOffset(width, height);
    state.x = clamp(state.x, -a.x, W + a.x);
    state.y = clamp(state.y, -a.y, H - b.y);
  }
  function elevation(x, y) {
    if (!grid || !renderer) return 0;
    const gx = clamp(x / W * (COLS - 1), 0, COLS - 1.0001), gy = clamp(y / H * (ROWS - 1), 0, ROWS - 1.0001);
    const ix = Math.floor(gx), iy = Math.floor(gy), dx = gx - ix, dy = gy - iy, n = iy * COLS + ix;
    if (dx + dy < 1) return grid[n] * (1 - dx - dy) + grid[n + 1] * dx + grid[n + COLS] * dy;
    return grid[n + 1] * (1 - dy) + grid[n + COLS] * (1 - dx) + grid[n + COLS + 1] * (dx + dy - 1);
  }
  function project(lon, lat) {
    const p = mercator(lon, lat), dy = (p.y - state.y) * scale, z = elevation(p.x, p.y) * scale;
    const w = 1 - (dy * Math.sin(state.pitch) + z * Math.cos(state.pitch)) / distance;
    return { x: width / 2 + (p.x - state.x) * scale / w, y: height / 2 + (dy * Math.cos(state.pitch) - z * Math.sin(state.pitch)) / w };
  }
  const center = () => geographic(state.x, state.y);
  const metersPerPixel = () => 40075016.686 * Math.cos(center().lat * radians) / (262144 * scale);
  function draw(now) {
    frame = 0;
    if (destroyed) return;
    if (animation) {
      const t = clamp((now - animation.start) / animation.ms, 0, 1);
      const points = animation.path, leg = (points.length - 1) * t, index = Math.min(Math.floor(leg), points.length - 2);
      const fraction = smooth(leg - index), a = points[index], b = points[index + 1];
      for (const key of ['x', 'y', 'zoom', 'pitch']) state[key] = mix(a[key], b[key], fraction);
      if (t === 1) animation = null;
    }
    constrain();
    if (renderer) renderer.draw(state, width, height, scale, distance);
    else image.style.transform = `translate(${width / 2}px, ${height / 2}px) perspective(${distance}px) rotateX(${state.pitch}rad) scale(${scale}) translate(${-state.x}px, ${-state.y}px)`;
    onChange({ ...center(), zoom: state.zoom, tilted, metersPerPixel: metersPerPixel() });
    if (animation) requestDraw();
  }
  function requestDraw() { if (!frame && !destroyed) frame = requestAnimationFrame(draw); }
  function resize() {
    width = Math.max(1, container.clientWidth); height = Math.max(1, container.clientHeight);
    const dpr = Math.min(devicePixelRatio || 1, 1.75);
    canvas.width = Math.round(width * dpr); canvas.height = Math.round(height * dpr);
    base = Math.min(width / 2010, height / 1510);
    constrain(); requestDraw();
  }
  function stop() { visited = true; animation = null; }
  function move(path, ms) {
    if (motion.matches) Object.assign(state, path.at(-1));
    else animation = { path, ms, start: performance.now() };
    constrain(); requestDraw();
  }
  function flyover() {
    stop(); tilted = true;
    Object.assign(state, motion.matches ? home : dunes);
    move([dunes, coast, home], 3500);
  }
  function reset() { stop(); tilted = true; move([{ ...state }, home], 450); }
  function focus(lon, lat) {
    stop(); move([{ ...state }, { ...state, ...mercator(lon, lat), zoom: Math.max(1.85, state.zoom) }], 520);
  }
  function setTilted(value) {
    stop(); tilted = Boolean(value);
    move([{ ...state }, { ...state, pitch: tilted ? home.pitch : 0 }], 400);
  }
  function scaleAt(factor, from, to = from) {
    const anchor = planeOffset(from.x, from.y);
    state.zoom = clamp(state.zoom * factor, .74, 6.4);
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
    return b ? { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, gap: Math.max(1, Math.hypot(a.x - b.x, a.y - b.y)) } : { ...a, gap: 1 };
  }
  listen(surface, 'pointerdown', e => {
    if (e.button !== 0) return;
    stop(); onInteract(); container.focus({ preventScroll: true });
    pointers.set(e.pointerId, local(e)); surface.setPointerCapture(e.pointerId); surface.style.cursor = 'grabbing';
  });
  listen(surface, 'pointermove', e => {
    if (!pointers.has(e.pointerId)) return;
    const previous = gesture(); pointers.set(e.pointerId, local(e)); const next = gesture();
    scaleAt(next.gap / previous.gap, previous, next);
  });
  const release = e => { pointers.delete(e.pointerId); if (!pointers.size) surface.style.cursor = 'grab'; };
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
    if (e.key in keys) { const [dx, dy] = keys[e.key]; state.x += dx / scale; state.y += dy / scale; constrain(); requestDraw(); }
    else if (e.key === 'Home') reset(); else zoomBy(e.key === '-' ? .8 : 1.25);
  });
  listen(motion, 'change', () => { if (motion.matches && animation) { Object.assign(state, animation.path.at(-1)); animation = null; requestDraw(); } });
  listen(canvas, 'webglcontextlost', e => {
    e.preventDefault(); renderer = null; canvas.hidden = true; image.hidden = false; requestDraw();
  });
  const observer = new ResizeObserver(resize);
  observer.observe(container); resize();
  async function load() {
    const heights = fetch(asset('elevation.bin'), { signal: abort.signal }).then(async r => r.ok ? new Uint8Array(await r.arrayBuffer()) : null).catch(() => null);
    image.src = asset('terrain-preview.webp');
    try { await image.decode(); } catch { image.src = asset('terrain.webp'); }
    if (destroyed) return;
    if (!visited) flyover();
    const bytes = await heights;
    if (destroyed) return;
    if (bytes?.length === COLS * ROWS) {
      // Heights are quantized in two metres. Exaggeration keeps regional relief legible.
      grid = Float32Array.from(bytes, n => n * 2 / 18);
      renderer = makeRenderer(canvas, grid, image);
      canvas.hidden = !renderer; image.hidden = Boolean(renderer); requestDraw();
    }
    const full = new Image(); full.src = asset('terrain.webp');
    try { await full.decode(); } catch { return; }
    if (destroyed) return;
    if (renderer) renderer.upload(full);
    image.src = full.src; requestDraw();
  }
  load().catch(() => { if (!destroyed) requestDraw(); });
  return { project, zoomBy, reset, focus, flyover, resize, getCenter: center, getZoom: () => state.zoom, getMetersPerPixel: metersPerPixel,
    setTilted, isTilted: () => tilted,
    destroy() { destroyed = true; abort.abort(); observer.disconnect(); cancelAnimationFrame(frame); renderer?.dispose(); surface.remove(); },
  };
}
