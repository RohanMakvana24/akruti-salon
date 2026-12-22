"use client";

import { useEffect, useRef, useState } from "react";

/*
 * Jelly Glass: a curved wall of glass tiles holding your photos. Drag, swipe or scroll and the wall slides with
 * momentum while every tile bows and wobbles like jelly in the way it's thrown, settling on a soft spring; the
 * tile under the pointer swells a little. Each tile is glass: the photo refracts at its edges under a bright rim
 * and a window glint. All tiles are one instanced WebGL2 draw; their wobble is a spring per tile on the CPU.
 */

export type JellyItem = { src: string; alt: string; label?: string };

type Props = {
  items: JellyItem[];
  onSelect?: (index: number) => void;
  /** Rows of tiles. */
  rows?: number;
  /** How much the tiles wobble, 0 to 2. */
  wobble?: number;
  /** How much the wall curves away, 0 (flat) to 2. */
  curve?: number;
  className?: string;
};

const COLS = 13;
const CELL_W = 512,
  CELL_H = 384,
  ATLAS_COLS = 4;

const VS = `#version 300 es
in vec2 aUv;
uniform vec2 uDisp[${COLS * 4}];
uniform float uLift[${COLS * 4}];
uniform float uScroll, uTileW, uTileH, uGapX, uGapY, uRadius, uDist, uGrow;
uniform int uRows, uBase, uN;
uniform mat4 uProj;
out vec2 vUv;
out vec2 vCell;
out float vLift;
void main() {
  int i = gl_InstanceID;
  int c = i / uRows, r = i % uRows;
  float col = float(uBase + c - ${Math.floor(COLS / 2)});
  float x0 = (col - uScroll) * uGapX;
  float y0 = (float(uRows - 1) * 0.5 - float(r)) * uGapY;
  vec2 d = uDisp[i];
  float lift = uLift[i];
  // The shadow pass draws each tile a little larger, so its soft shadow has room around it.
  vec2 q = (aUv * 2.0 - 1.0) * uGrow;
  // Jelly: the middle of each edge bows further than its corners, so a throw bends the tile.
  vec2 local = vec2(q.x * uTileW, -q.y * uTileH) * 0.5 * (1.0 + lift * 0.07);
  local.x += d.x * (1.0 - q.y * q.y);
  local.y += d.y * (1.0 - q.x * q.x);
  float x = x0 + local.x;
  float th = x / uRadius;
  vec3 p = vec3(uRadius * sin(th), y0 + local.y, uRadius * cos(th) - uRadius - uDist + lift * 0.08);
  int n = (int(col) * uRows + r) % uN;
  if (n < 0) n += uN;
  vCell = vec2(float(n % ${ATLAS_COLS}), float(n / ${ATLAS_COLS}));
  vUv = 0.5 + (aUv - 0.5) * uGrow;
  vLift = lift;
  gl_Position = uProj * vec4(p, 1.0);
}`;

const FS = `#version 300 es
precision highp float;
in vec2 vUv;
in vec2 vCell;
in float vLift;
uniform sampler2D uTex;
uniform sampler2D uLab;
uniform vec2 uAtlas;
uniform float uAspect;
uniform int uPass;
out vec4 outColor;
const float RAD = 0.14;
const float RIM = 0.16;
float box(vec2 p, vec2 b, float r) { vec2 q = abs(p) - b + r; return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r; }
vec3 photo(vec2 uv) { return texture(uTex, (vCell + clamp(uv, 0.004, 0.996)) / uAtlas).rgb; }
void main() {
  vec2 half_ = vec2(uAspect, 1.0) * 0.5;
  vec2 p = (vUv - 0.5) * vec2(uAspect, 1.0);

  // Pass 0: a soft shadow on the wall below each tile, tinted with the photo's own colour.
  if (uPass == 0) {
    float ds = box(p - vec2(0.02, 0.075), half_ * 0.97, RAD);
    float a = (1.0 - smoothstep(-0.08, 0.17, ds)) * (0.3 + vLift * 0.08);
    vec3 avg = textureLod(uTex, (vCell + 0.5) / uAtlas, 7.0).rgb;
    outColor = vec4(mix(vec3(0.27, 0.28, 0.36), avg * 0.75, 0.6), a);
    return;
  }

  float d = box(p, half_, RAD);
  if (d > 0.002) discard;
  float e = 0.0015;
  vec2 g = normalize(vec2(box(p + vec2(e, 0.0), half_, RAD) - box(p - vec2(e, 0.0), half_, RAD), box(p + vec2(0.0, e), half_, RAD) - box(p - vec2(0.0, e), half_, RAD)) + 1e-6);

  // The slab's profile: flat in the middle, rounding over like a pillow into the rim. t is 0 inside, 1 at the edge.
  float t = 1.0 - clamp(-d / RIM, 0.0, 1.0);
  float rise = sqrt(max(0.0, 1.0 - t * t));
  float slope = min(t / max(0.08, rise), 5.0);
  vec3 n = normalize(vec3(g * slope * 0.75, 1.0));

  // Refraction: a slight lens over the whole tile, and toward the rim the glass pulls the photo in from further
  // inside, each colour by a different amount, so the edge smears and splits into faint colour fringes.
  vec2 base = 0.5 + (vUv - 0.5) * 0.955;
  vec2 pull = -g * pow(t, 1.7) * 0.11 / vec2(uAspect, 1.0);
  vec3 col = vec3(photo(base + pull * 0.82).r, photo(base + pull).g, photo(base + pull * 1.22).b);

  // Light caught in the thick glass: the edge glows brighter and richer in the photo's own colour.
  float luma = dot(col, vec3(0.299, 0.587, 0.114));
  vec3 rich = clamp(mix(vec3(luma), col, 1.35) * 1.18 + 0.03, 0.0, 1.0);
  col = mix(col, rich, smoothstep(0.25, 0.95, t));
  // A faint line where the flat face meets the rounded rim.
  col *= 1.0 - 0.045 * exp(-pow((t - 0.1) / 0.08, 2.0));

  // Reflections: a studio sky in the rim (white above, cool below) with a soft rainbow sheen, stronger the more the
  // surface turns away (Fresnel).
  float fres = pow(1.0 - n.z, 1.15);
  vec3 sky = mix(vec3(1.0), vec3(0.78, 0.82, 0.98), smoothstep(-0.6, 0.8, n.y));
  float ang = atan(g.y, g.x);
  vec3 iri = 0.5 + 0.5 * cos(6.2831 * (vec3(0.0, 0.33, 0.67) + ang * 0.32 + t * 0.9));
  vec3 env = mix(sky, iri, 0.32);
  col = mix(col, env, clamp(fres * 0.95, 0.0, 0.72));
  // The rim facing up catches the sky as a long pale band; the rim facing down glows with light passing through.
  col = mix(col, vec3(1.0), smoothstep(0.3, 0.95, t) * max(0.0, -g.y) * 0.3);
  col += rich * smoothstep(0.4, 1.0, t) * max(0.0, g.y) * 0.22;

  // Highlights: a key light from the top left and a weaker fill from the bottom right, sharp on the rounded rim.
  vec3 V = vec3(0.0, 0.0, 1.0);
  vec3 L1 = normalize(vec3(-0.55, -0.7, 0.55));
  vec3 L2 = normalize(vec3(0.6, 0.65, 0.5));
  // Two widths for each: a broad bloom and a sharp core, so highlights streak along the rim, not just dot the corners.
  float h1 = max(dot(n, normalize(L1 + V)), 0.0);
  float h2 = max(dot(n, normalize(L2 + V)), 0.0);
  float spec = pow(h1, 14.0) * 0.25 + pow(h2, 18.0) * 0.1;
  // The sharp highlights run along the rim as arcs: a long one over the top left, a shorter one down the right.
  float k1 = exp(-pow((t - 0.7) / 0.1, 2.0)) * pow(max(0.0, dot(g, normalize(vec2(-0.45, -0.9)))), 1.4) * 0.6;
  float k2 = exp(-pow((t - 0.76) / 0.08, 2.0)) * pow(max(0.0, dot(g, normalize(vec2(0.9, 0.35)))), 2.2) * 0.38;
  col += spec + k1 + k2;
  // A thin bright line hugging the outline, brightest along the top and left.
  float lit = 0.35 + 0.65 * max(0.0, dot(g, normalize(vec2(-0.55, -0.85))));
  col += smoothstep(0.01, 0.0, abs(d + 0.0055)) * 0.6 * lit;
  // A broad soft sheen across the upper face, like a window reflected in the glass.
  float sheen = smoothstep(0.62, 0.0, vUv.y) * smoothstep(1.05, 0.2, vUv.x + vUv.y * 0.6) * 0.12;
  col += sheen + vLift * 0.04;

  // The label sits on the glass, sharp and unbent.
  vec4 lab = texture(uLab, (vCell + vUv) / uAtlas);
  col = mix(col, lab.rgb / max(lab.a, 1e-4), lab.a);

  float a = smoothstep(0.002, -0.003, d);
  outColor = vec4(clamp(col, 0.0, 1.0), a);
}`;

function perspective(fov: number, aspect: number, near: number, far: number) {
  const f = 1 / Math.tan(fov / 2),
    nf = 1 / (near - far);
  return new Float32Array([f / aspect, 0, 0, 0, 0, f, 0, 0, 0, 0, (far + near) * nf, -1, 0, 0, 2 * far * near * nf, 0]);
}

export function JellyGlass({ items, onSelect, rows = 3, wobble = 1, curve = 1, className = "" }: Props) {
  const [fallback, setFallback] = useState(false);
  const select = useRef(onSelect);
  useEffect(() => { select.current = onSelect; }, [onSelect]);
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const settings = useRef({ wobble, curve });
  const wakeRef = useRef<() => void>(() => {});
  useEffect(() => {
    settings.current = { wobble, curve };
    wakeRef.current();
  }, [wobble, curve]);

  useEffect(() => {
    if (fallback || !items.length) return;
    const el = box.current!;
    const cv = canvas.current!;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setFallback(true);
      return;
    }
    const gl = cv.getContext("webgl2", { antialias: true, premultipliedAlpha: false });
    if (!gl) { setFallback(true); return; }
    const R = Math.max(1, Math.min(4, Math.round(rows)));

    const shader = (type: number, code: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, code);
      gl.compileShader(s);
      return s;
    };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, shader(gl.VERTEX_SHADER, VS));
    gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, FS));
    gl.linkProgram(prog);
    gl.getAttachedShaders(prog)?.forEach(shader => gl.deleteShader(shader));
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      gl.deleteProgram(prog);
      setFallback(true);
      return;
    }
    gl.useProgram(prog);
    const u = (n: string) => gl.getUniformLocation(prog, n);

    // One finely divided tile, drawn once per tile.
    const S = 18;
    const uv: number[] = [];
    for (let j = 0; j < S; j++)
      for (let i = 0; i < S; i++) {
        const a = [i / S, j / S],
          b = [(i + 1) / S, j / S],
          c = [i / S, (j + 1) / S],
          d = [(i + 1) / S, (j + 1) / S];
        uv.push(...a, ...c, ...b, ...b, ...c, ...d);
      }
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(uv), gl.STATIC_DRAW);
    const aUv = gl.getAttribLocation(prog, "aUv");
    gl.enableVertexAttribArray(aUv);
    gl.vertexAttribPointer(aUv, 2, gl.FLOAT, false, 0, 0);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

    // Every photo in one atlas, cropped to the tile's shape, its label printed in the corner.
    const atlasRows = Math.ceil(items.length / ATLAS_COLS);
    const atlas = document.createElement("canvas");
    atlas.width = CELL_W * ATLAS_COLS;
    atlas.height = CELL_H * atlasRows;
    const g = atlas.getContext("2d")!;
    const tex = gl.createTexture()!;
    const upload = () => {
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, atlas);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    };
    g.fillStyle = "#dec5ce";
    g.fillRect(0, 0, atlas.width, atlas.height);
    let atlasDirty = true;
    let alive = true;
    const family = getComputedStyle(el).fontFamily || "sans-serif";

    // Labels live in an atlas of their own, read without the glass's bending, so they stay sharp on the surface.
    const labels = document.createElement("canvas");
    labels.width = atlas.width;
    labels.height = atlas.height;
    const lg = labels.getContext("2d")!;
    const labTex = gl.createTexture()!;
    // Labels grow when tiles are small on screen (phones), so they stay readable.
    let labelScale = 1;
    const drawLabels = () => {
      lg.clearRect(0, 0, labels.width, labels.height);
      const k = labelScale;
      items.forEach((it, n) => {
        if (!it.label) return;
        const x0 = (n % ATLAS_COLS) * CELL_W,
          y0 = Math.floor(n / ATLAS_COLS) * CELL_H;
        const y = y0 + CELL_H - 46 * k;
        lg.save();
        lg.shadowColor = "rgba(0,0,0,0.35)";
        lg.shadowBlur = 14;
        lg.shadowOffsetY = 2;
        lg.fillStyle = "rgba(255,255,255,0.85)";
        lg.font = `500 ${Math.round(24 * k)}px ${family}`;
        const num = String(n + 1).padStart(2, "0");
        lg.fillText(num, x0 + 44, y);
        const nw = lg.measureText(num).width;
        lg.fillStyle = "#ffffff";
        lg.font = `600 ${Math.round(31 * k)}px ${family}`;
        lg.fillText(it.label, x0 + 44 + nw + 12 * k, y, CELL_W - 88 - nw);
        lg.restore();
      });
      gl.bindTexture(gl.TEXTURE_2D, labTex);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, labels);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    };
    drawLabels();
    // Once the web font is in, the labels are set again in it.
    document.fonts?.ready.then(() => {
      if (!alive) return;
      drawLabels();
      wake();
    });
    const loading = items.map((it, n) => {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.decoding = "async";
      img.onload = () => {
        if (!alive) return;
        const x0 = (n % ATLAS_COLS) * CELL_W,
          y0 = Math.floor(n / ATLAS_COLS) * CELL_H;
        const s = Math.max(CELL_W / img.naturalWidth, CELL_H / img.naturalHeight);
        g.save();
        g.beginPath();
        g.rect(x0, y0, CELL_W, CELL_H);
        g.clip();
        g.drawImage(img, x0 + (CELL_W - img.naturalWidth * s) / 2, y0 + (CELL_H - img.naturalHeight * s) / 2, img.naturalWidth * s, img.naturalHeight * s);
        if (it.label) {
          // A soft shade under the label so it reads on any photo.
          const sh = g.createLinearGradient(0, y0 + CELL_H * 0.55, 0, y0 + CELL_H);
          sh.addColorStop(0, "rgba(0,0,0,0)");
          sh.addColorStop(0.55, "rgba(26,12,21,0.46)");
          sh.addColorStop(1, "rgba(26,12,21,0.78)");
          g.fillStyle = sh;
          g.fillRect(x0, y0 + CELL_H * 0.55, CELL_W, CELL_H * 0.45);
        }
        g.restore();
        atlasDirty = true;
        wake();
      };
      img.src = it.src;
      return img;
    });

    let w = 0,
      h = 0,
      dpr = 1;
    let tileW = 1,
      tileH = 0.75,
      gapX = 1.1,
      gapY = 0.85,
      dist = 4;
    // The wall's position in columns, its speed, and each tile's wobble (offset and speed) and swell.
    let scroll = 0,
      vel = 0;
    const N = COLS * R;
    const disp = new Float32Array(N * 2),
      dvel = new Float32Array(N * 2),
      lift = new Float32Array(N),
      stiff = Float32Array.from({ length: N }, () => 70 + Math.random() * 60);
    let hoverTile = -1;
    let visible = false,
      running = false,
      raf = 0,
      last = 0;
    const FOV = 0.62;

    const layout = () => {
      const r = el.getBoundingClientRect();
      w = r.width;
      h = r.height;
      if (!w || !h) return;
      dpr = Math.min(2, window.devicePixelRatio || 1);
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);
      gl.viewport(0, 0, cv.width, cv.height);
      // Tiles are 4:3; the rows fill about three quarters of the height, and phones show about two across.
      const aspect = w / h;
      tileH = 1;
      tileW = 4 / 3;
      gapX = tileW * 1.1;
      gapY = tileH * 1.12;
      const t = 2 * Math.tan(FOV / 2);
      const byRows = (gapY * R) / 0.78 / t;
      const byCols = (gapX * (Math.min(4.6, Math.max(1.55, w / 285)))) / (t * aspect);
      dist = Math.max(byRows, byCols);
      // A tile's width on screen; below about 300px the labels are set larger.
      const tilePx = (tileW / (t * dist * aspect)) * w;
      const next = Math.min(1.7, Math.max(1, 300 / tilePx));
      if (Math.abs(next - labelScale) > 0.05) {
        labelScale = next;
        drawLabels();
      }
      draw();
    };

    const draw = () => {
      if (!w) return;
      // Coalesce image decodes into a single texture upload per visible frame.
      if (atlasDirty) {
        upload();
        atlasDirty = false;
      }
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniformMatrix4fv(u("uProj"), false, perspective(FOV, w / h, 0.1, 60));
      gl.uniform2fv(u("uDisp"), disp);
      gl.uniform1fv(u("uLift"), lift);
      gl.uniform1f(u("uScroll"), scroll);
      gl.uniform1f(u("uTileW"), tileW);
      gl.uniform1f(u("uTileH"), tileH);
      gl.uniform1f(u("uGapX"), gapX);
      gl.uniform1f(u("uGapY"), gapY);
      gl.uniform1f(u("uRadius"), 9 / Math.max(0.05, settings.current.curve));
      gl.uniform1f(u("uDist"), dist);
      gl.uniform1i(u("uRows"), R);
      gl.uniform1i(u("uBase"), Math.floor(scroll));
      gl.uniform1i(u("uN"), items.length);
      gl.uniform2f(u("uAtlas"), ATLAS_COLS, atlasRows);
      gl.uniform1f(u("uAspect"), tileW / tileH);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.uniform1i(u("uTex"), 0);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, labTex);
      gl.uniform1i(u("uLab"), 1);
      gl.bindVertexArray(vao);
      // Every shadow first, then every tile, so no shadow falls across a neighbouring tile.
      gl.uniform1i(u("uPass"), 0);
      gl.uniform1f(u("uGrow"), 1.35);
      gl.drawArraysInstanced(gl.TRIANGLES, 0, S * S * 6, N);
      gl.uniform1i(u("uPass"), 1);
      gl.uniform1f(u("uGrow"), 1);
      gl.drawArraysInstanced(gl.TRIANGLES, 0, S * S * 6, N);
    };

    /** Which tile is under a point on screen, by the instance numbering the shader uses. */
    const tileAt = (px: number, py: number) => {
      const t = 2 * Math.tan(FOV / 2) * dist;
      const wx = (px / w - 0.5) * t * (w / h),
        wy = (0.5 - py / h) * t;
      const col = Math.round(wx / gapX + scroll);
      const r = Math.round((R - 1) / 2 - wy / gapY);
      if (r < 0 || r >= R) return -1;
      if (Math.abs(wx / gapX + scroll - col) * gapX > tileW / 2 || Math.abs(((R - 1) / 2 - r) * gapY - wy) > tileH / 2) return -1;
      const c = col - Math.floor(scroll) + Math.floor(COLS / 2);
      return c >= 0 && c < COLS ? c * R + r : -1;
    };

    const frame = (now: number) => {
      const dt = Math.min(0.033, (now - last) / 1000);
      last = now;
      let base = Math.floor(scroll);
      if (!drag) {
        // Momentum, then a soft settle on the nearest column.
        vel *= Math.exp(-dt * 3.2);
        if (Math.abs(vel) < 0.6) vel += (Math.round(scroll) - scroll) * 30 * dt;
        scroll += vel * dt;
      }
      // The tiles' springs are numbered from the wall's first column, so shift them as it crosses one.
      const nb = Math.floor(scroll);
      if (nb !== base) {
        const shift = (nb - base) * R;
        const move = (a: Float32Array, k: number) => {
          const copy = a.slice();
          for (let i = 0; i < N; i++) {
            const from = i + shift;
            for (let j = 0; j < k; j++) a[i * k + j] = from >= 0 && from < N ? copy[from * k + j] : 0;
          }
        };
        move(disp, 2);
        move(dvel, 2);
        move(lift, 1);
        base = nb;
      }
      let moving = drag != null || Math.abs(vel) > 0.01 || Math.abs(Math.round(scroll) - scroll) > 0.002;
      const wob = settings.current.wobble;
      // The furthest a tile's edge may bow, in world units (a tile is 1.33 wide): about a tenth of its width.
      const maxBend = Math.max(0.001, 0.13 * wob);
      for (let i = 0; i < N; i++) {
        // Each tile leans against the way the wall moves, as jelly would, and springs back with a wobble. The lean
        // eases off as the speed climbs (a soft cap), so even a hard throw only bows the tiles, never warps them.
        const tx = maxBend * Math.tanh((-vel * 0.028 * wob) / maxBend);
        const k = stiff[i];
        dvel[i * 2] += ((tx - disp[i * 2]) * k - dvel[i * 2] * 5.5) * dt;
        disp[i * 2] += dvel[i * 2] * dt;
        dvel[i * 2 + 1] += ((0 - disp[i * 2 + 1]) * k - dvel[i * 2 + 1] * 5.5) * dt;
        disp[i * 2 + 1] += dvel[i * 2 + 1] * dt;
        const lt = i === hoverTile ? 1 : 0;
        lift[i] += (lt - lift[i]) * (1 - Math.exp(-dt * 8));
        if (Math.abs(dvel[i * 2]) + Math.abs(disp[i * 2] - tx) + Math.abs(dvel[i * 2 + 1]) > 0.002 || Math.abs(lt - lift[i]) > 0.003) moving = true;
      }
      draw();
      if (visible && moving) raf = requestAnimationFrame(frame);
      else running = false;
    };
    const wake = () => {
      if (running || !visible) return;
      running = true;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };
    wakeRef.current = () => draw();

    let startX = 0, startY = 0;
    let drag: { x: number; t: number } | null = null;
    const perPx = () => 1 / ((gapX / (2 * Math.tan(FOV / 2) * dist * (w / h))) * w);
    const onDown = (e: PointerEvent) => {
      if (e.button !== 0 || !e.isPrimary) return;
      startX = e.clientX;
      startY = e.clientY;
      drag = { x: e.clientX, t: performance.now() };
      vel = 0;
      el.setPointerCapture(e.pointerId);
      wake();
    };
    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      hoverTile = e.pointerType === "mouse" ? tileAt(e.clientX - r.left, e.clientY - r.top) : -1;
      if (drag) {
        const now = performance.now();
        const d = (e.clientX - drag.x) * perPx();
        const dt = Math.max(0.008, (now - drag.t) / 1000);
        scroll -= d;
        vel = vel * 0.5 + (-d / dt) * 0.5;
        drag = { x: e.clientX, t: now };
      }
      wake();
    };
    const onUp = (e: PointerEvent) => {
      if (drag && e.type === "pointerup" && Math.hypot(e.clientX - startX, e.clientY - startY) < 6) {
        const rect = el.getBoundingClientRect();
        const tile = tileAt(e.clientX - rect.left, e.clientY - rect.top);
        if (tile >= 0) {
          const index = (Math.floor(scroll) - Math.floor(COLS / 2)) * R + tile;
          select.current?.(((index % items.length) + items.length) % items.length);
        }
      }
      drag = null;
      wake();
    };
    const onLeave = () => {
      hoverTile = -1;
      wake();
    };
    const onWheel = (e: WheelEvent) => {
      // Leave vertical scrolling to the salon page.
      if (!e.shiftKey && Math.abs(e.deltaY) >= Math.abs(e.deltaX)) return;
      const d = e.deltaX || e.deltaY;
      if (Math.abs(d) < 1) return;
      e.preventDefault();
      vel += d * 0.012;
      wake();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      e.preventDefault();
      vel += e.key === "ArrowRight" ? 3.5 : -3.5;
      wake();
    };

    const io = new IntersectionObserver(([en]) => {
      visible = en.isIntersecting;
      if (visible) wake();
      else {
        cancelAnimationFrame(raf);
        running = false;
      }
    });
    const ro = new ResizeObserver(layout);
    const lost = () => setFallback(true);
    cv.addEventListener("webglcontextlost", lost);
    io.observe(el);
    ro.observe(el);
    el.addEventListener("pointerdown", onDown);
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerup", onUp);
    el.addEventListener("pointercancel", onUp);
    el.addEventListener("pointerleave", onLeave);
    el.addEventListener("wheel", onWheel, { passive: false });
    el.addEventListener("keydown", onKey);
    return () => {
      alive = false;
      loading.forEach((img) => (img.onload = null));
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerup", onUp);
      el.removeEventListener("pointercancel", onUp);
      el.removeEventListener("pointerleave", onLeave);
      el.removeEventListener("wheel", onWheel);
      el.removeEventListener("keydown", onKey);
      gl.deleteTexture(tex);
      gl.deleteTexture(labTex);
      cv.removeEventListener("webglcontextlost", lost);
      gl.deleteVertexArray(vao);
      gl.deleteBuffer(buf);
      gl.deleteProgram(prog);
      wakeRef.current = () => {};
    };
  }, [items, rows, fallback]);

  if (fallback) {
    return (
      <div className="grid h-full auto-cols-[67%] grid-flow-col grid-rows-2 gap-4 overflow-x-auto px-5 py-4 sm:auto-cols-[36%] lg:auto-cols-[23%]">
        {items.map((item, index) => (
          <button type="button" key={item.src} onClick={() => onSelect?.(index)}
            className="relative overflow-hidden rounded-2xl focus-ring">
            <img src={item.src} alt={item.alt} className="size-full object-cover" />
            <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent px-4 pt-9 pb-4 text-left text-sm font-semibold text-white">
              {item.label}
            </span>
          </button>
        ))}
      </div>
    );
  }

  return (
    <div ref={box} tabIndex={0} role="region" aria-roledescription="carousel" aria-label="Product photos, drag or use the arrow keys" className={`relative size-full cursor-grab touch-pan-y outline-none select-none active:cursor-grabbing focus-visible:ring-2 focus-visible:ring-current/40 ${className}`}>
      <canvas ref={canvas} aria-hidden="true" className="absolute inset-0 size-full" />
      <ul className="sr-only">
        {items.map((it) => (
          <li key={it.src}>{it.label ? `${it.label}: ${it.alt}` : it.alt}</li>
        ))}
      </ul>
    </div>
  );
}

export default JellyGlass;
