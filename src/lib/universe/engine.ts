// A small WebGL2 renderer: flat-shaded meshes, point clouds, ribbons, glow, and an ordered-dither finish.
import * as S from './shaders';
import type { Geo } from './geometry';
import { lookAt, mat, perspective, type M4, type V3 } from './math';

export interface Mesh { vao: WebGLVertexArrayObject; count: number }
export interface Points extends Mesh { world: boolean; spin: number }
export interface Lighting {
  light: V3; lightColor: V3; fillDir: V3; fillColor: V3; ambient: V3; falloff: number;
}
export interface MeshOptions { rim?: V3; fill?: number; pulse?: number; pulseColor?: V3; boost?: number }
export interface Camera { eye: V3; target: V3; fov: number; shift: [number, number] }
interface Program { id: WebGLProgram; u: Record<string, WebGLUniformLocation | null> }
interface Target { fbo: WebGLFramebuffer; tex: WebGLTexture; w: number; h: number }

const BLACK: V3 = [0, 0, 0];

export class Engine {
  gl: WebGL2RenderingContext;
  width = 1;
  height = 1;
  dpr = 1;
  time = 0;
  vp: M4 = new Float32Array(16);
  camera: Camera = { eye: [0, 0, 10], target: [0, 0, 0], fov: 0.7, shift: [0, 0] };
  lighting!: Lighting;
  private programs: Record<string, Program> = {};
  private msaa!: { fbo: WebGLFramebuffer; color: WebGLRenderbuffer; depth: WebGLRenderbuffer };
  private scene!: Target;
  private glow!: [Target, Target];
  private sky!: Target;
  private empty: WebGLVertexArrayObject;
  private ribbonVao: WebGLVertexArrayObject;
  private ribbonBuffer: WebGLBuffer;

  constructor(public canvas: HTMLCanvasElement) {
    const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false, powerPreference: 'high-performance' });
    if (!gl) throw new Error('WebGL2 is unavailable');
    this.gl = gl;
    this.programs = {
      mesh: this.program(S.meshVert, S.meshFrag),
      point: this.program(S.pointVert, S.pointFrag),
      ribbon: this.program(S.ribbonVert, S.ribbonFrag),
      sprite: this.program(S.spriteVert, S.spriteFrag),
      sky: this.program(S.fullVert, S.skyFrag),
      copy: this.program(S.fullVert, S.copyFrag),
      bright: this.program(S.fullVert, S.brightFrag),
      blur: this.program(S.fullVert, S.blurFrag),
      post: this.program(S.fullVert, S.postFrag),
    };
    this.empty = gl.createVertexArray();
    this.ribbonVao = gl.createVertexArray();
    this.ribbonBuffer = gl.createBuffer();
    gl.bindVertexArray(this.ribbonVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.ribbonBuffer);
    this.attributes([3, 3, 2]);
  }

  private program(vertex: string, fragment: string): Program {
    const gl = this.gl;
    const id = gl.createProgram();
    for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(shader) || 'Shader failed');
      gl.attachShader(id, shader);
    }
    gl.linkProgram(id);
    if (!gl.getProgramParameter(id, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(gl.getProgramInfoLog(id) || 'Program failed');
    const u: Program['u'] = {};
    const count = gl.getProgramParameter(id, gl.ACTIVE_UNIFORMS) ?? 0;
    for (let i = 0; i < count; i++) {
      const info = gl.getActiveUniform(id, i);
      if (info) u[info.name] = gl.getUniformLocation(id, info.name);
    }
    return { id, u };
  }

  private attributes(sizes: number[]) {
    const gl = this.gl;
    const stride = sizes.reduce((a, b) => a + b) * 4;
    let offset = 0;
    sizes.forEach((n, i) => {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, n, gl.FLOAT, false, stride, offset);
      offset += n * 4;
    });
  }

  private upload(data: number[], sizes: number[]): Mesh {
    const gl = this.gl;
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
    this.attributes(sizes);
    return { vao, count: data.length / sizes.reduce((a, b) => a + b) };
  }

  mesh(geo: Geo): Mesh { return this.upload(geo.data, [3, 3, 3, 3]); }
  /** Each point is x, y, z, size, r, g, b, phase. */
  points(data: number[], world: boolean, spin = 0): Points { return { ...this.upload(data, [4, 4]), world, spin }; }

  private texture(filter: number): WebGLTexture {
    const gl = this.gl;
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    for (const p of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, p, filter);
    for (const p of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, p, gl.CLAMP_TO_EDGE);
    return tex;
  }

  private target(w: number, h: number, filter: number): Target {
    const gl = this.gl;
    const tex = this.texture(filter);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    const fbo = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    return { fbo, tex, w, h };
  }

  resize(cssWidth: number, cssHeight: number, dpr: number) {
    const w = Math.max(2, Math.round(cssWidth * dpr)), h = Math.max(2, Math.round(cssHeight * dpr));
    if (this.scene && w === this.width && h === this.height) return;
    const gl = this.gl;
    this.width = this.canvas.width = w;
    this.height = this.canvas.height = h;
    this.dpr = dpr;
    if (this.scene) {
      for (const t of [this.scene, this.sky, ...this.glow]) { gl.deleteTexture(t.tex); gl.deleteFramebuffer(t.fbo); }
      gl.deleteFramebuffer(this.msaa.fbo);
      gl.deleteRenderbuffer(this.msaa.color);
      gl.deleteRenderbuffer(this.msaa.depth);
    }
    const samples = Math.min(4, gl.getParameter(gl.MAX_SAMPLES) as number);
    const fbo = gl.createFramebuffer(), color = gl.createRenderbuffer(), depth = gl.createRenderbuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.bindRenderbuffer(gl.RENDERBUFFER, color);
    gl.renderbufferStorageMultisample(gl.RENDERBUFFER, samples, gl.RGBA8, w, h);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, color);
    gl.bindRenderbuffer(gl.RENDERBUFFER, depth);
    gl.renderbufferStorageMultisample(gl.RENDERBUFFER, samples, gl.DEPTH_COMPONENT24, w, h);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, depth);
    this.msaa = { fbo, color, depth };
    this.scene = this.target(w, h, gl.LINEAR);
    const gw = Math.max(2, w >> 2), gh = Math.max(2, h >> 2);
    this.glow = [this.target(gw, gh, gl.LINEAR), this.target(gw, gh, gl.LINEAR)];
    const cell = 3 * dpr;
    this.sky = this.target(Math.max(2, Math.ceil(w / cell)), Math.max(2, Math.ceil(h / cell)), gl.NEAREST);
  }

  private use(name: string): Program {
    const p = this.programs[name];
    this.gl.useProgram(p.id);
    return p;
  }

  private full(target: Target | null) {
    const gl = this.gl;
    gl.bindFramebuffer(gl.FRAMEBUFFER, target?.fbo ?? null);
    gl.viewport(0, 0, target?.w ?? this.width, target?.h ?? this.height);
    gl.bindVertexArray(this.empty);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  /** Camera and light are the same for every mesh in a frame, so they are sent once. */
  private meshStale = true;

  begin(camera: Camera) {
    const gl = this.gl;
    this.meshStale = true;
    this.camera = camera;
    const aspect = this.width / this.height;
    const projection = perspective(camera.fov, aspect, 0.05, 1500, camera.shift);
    const view = lookAt(camera.eye, camera.target);
    this.vp = mat(projection, view);
    gl.disable(gl.BLEND);
    gl.disable(gl.DEPTH_TEST);
    gl.activeTexture(gl.TEXTURE0);
    {
      const p = this.use('sky');
      // Transposing the view rotation inverts it.
      const v = view;
      gl.uniformMatrix4fv(p.u.uInv, false, [v[0], v[4], v[8], 0, v[1], v[5], v[9], 0, v[2], v[6], v[10], 0, 0, 0, 0, 1]);
      gl.uniform2f(p.u.uF, projection[0], projection[5]);
      gl.uniform2f(p.u.uShift, ...camera.shift);
      this.full(this.sky);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.msaa.fbo);
    gl.viewport(0, 0, this.width, this.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    {
      const p = this.use('copy');
      gl.bindTexture(gl.TEXTURE_2D, this.sky.tex);
      gl.uniform1i(p.u.uTex, 0);
      gl.bindVertexArray(this.empty);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    gl.enable(gl.DEPTH_TEST);
    // Colour is premultiplied; the bloom mask in alpha is left alone by translucent layers.
    gl.blendFuncSeparate(gl.ONE, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE);
  }

  drawMesh(mesh: Mesh, model: M4, options: MeshOptions = {}) {
    const gl = this.gl, l = this.lighting;
    const { u } = this.use('mesh');
    gl.disable(gl.BLEND);
    gl.depthMask(true);
    gl.uniformMatrix4fv(u.uM, false, model);
    if (this.meshStale) {
      this.meshStale = false;
      gl.uniformMatrix4fv(u.uVP, false, this.vp);
      gl.uniform3fv(u.uCam, this.camera.eye);
      gl.uniform3fv(u.uLight, l.light);
      gl.uniform3fv(u.uLightCol, l.lightColor);
      gl.uniform3fv(u.uFillDir, l.fillDir);
      gl.uniform3fv(u.uFillCol, l.fillColor);
      gl.uniform3fv(u.uAmb, l.ambient);
      gl.uniform1f(u.uFall, l.falloff);
      gl.uniform1f(u.uTime, this.time);
    }
    gl.uniform3fv(u.uRim, options.rim ?? BLACK);
    gl.uniform3fv(u.uPulseCol, options.pulseColor ?? BLACK);
    gl.uniform1f(u.uFill, options.fill ?? 1);
    gl.uniform1f(u.uPulse, options.pulse ?? -1);
    gl.uniform1f(u.uBoost, options.boost ?? 1);
    gl.bindVertexArray(mesh.vao);
    gl.drawArrays(gl.TRIANGLES, 0, mesh.count);
  }

  private translucent() {
    this.gl.enable(this.gl.BLEND);
    this.gl.depthMask(false);
  }

  drawPoints(points: Points, offset: V3) {
    const gl = this.gl;
    const { u } = this.use('point');
    this.translucent();
    gl.uniformMatrix4fv(u.uVP, false, this.vp);
    gl.uniform3fv(u.uOff, offset);
    gl.uniform1f(u.uTime, this.time);
    gl.uniform1f(u.uDpr, this.dpr);
    gl.uniform1f(u.uH, this.height);
    gl.uniform1f(u.uWorld, points.world ? 1 : 0);
    gl.uniform1f(u.uSpin, points.spin);
    gl.bindVertexArray(points.vao);
    gl.drawArrays(gl.POINTS, 0, points.count);
  }

  private ribbonData(path: V3[]): number[] {
    const data: number[] = [];
    path.forEach((p, i) => {
      const last = i === path.length - 1;
      const next: V3 = last ? [2 * p[0] - path[i - 1][0], 2 * p[1] - path[i - 1][1], 2 * p[2] - path[i - 1][2]] : path[i + 1];
      for (const side of [-1, 1]) data.push(...p, ...next, side, i / (path.length - 1));
    });
    return data;
  }
  /** Upload a path once so it can be drawn every frame without rebuilding it. */
  path(points: V3[]): Mesh { return this.upload(this.ribbonData(points), [3, 3, 2]); }

  /** Screen-width line through `path`. A positive `dash` animates travelling packets. */
  drawRibbon(path: V3[] | Mesh, color: V3, alpha: number, width: number, dash = 0) {
    const gl = this.gl;
    const { u } = this.use('ribbon');
    this.translucent();
    gl.uniformMatrix4fv(u.uVP, false, this.vp);
    gl.uniform2f(u.uRes, this.width, this.height);
    gl.uniform1f(u.uWidth, width * this.dpr);
    gl.uniform4f(u.uCol, ...color, alpha);
    gl.uniform1f(u.uTime, this.time);
    gl.uniform1f(u.uDash, dash);
    if (!Array.isArray(path)) {
      gl.bindVertexArray(path.vao);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, path.count);
      return;
    }
    gl.bindVertexArray(this.ribbonVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.ribbonBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(this.ribbonData(path)), gl.DYNAMIC_DRAW);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, path.length * 2);
  }

  /** Camera-facing halo. `inner` is where the falloff starts, as a fraction of the radius. */
  drawHalo(at: V3, radius: number, color: V3, alpha: number, inner: number) {
    const v = lookAt(this.camera.eye, this.camera.target);
    this.sprite(at, [v[0] * radius, v[4] * radius, v[8] * radius], [v[1] * radius, v[5] * radius, v[9] * radius], color, alpha, inner);
  }
  private sprite(at: V3, x: V3, y: V3, color: V3, alpha: number, inner: number) {
    const gl = this.gl;
    const { u } = this.use('sprite');
    this.translucent();
    gl.uniformMatrix4fv(u.uVP, false, this.vp);
    gl.uniform3fv(u.uPos, at);
    gl.uniform3fv(u.uX, x);
    gl.uniform3fv(u.uY, y);
    gl.uniform4f(u.uCol, ...color, alpha);
    gl.uniform1f(u.uInner, inner);
    gl.bindVertexArray(this.empty);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  /** Resolve antialiasing, blur the glow mask, then composite with the dither pass. */
  finish(fade: number) {
    const gl = this.gl;
    gl.depthMask(true);
    gl.disable(gl.BLEND);
    gl.disable(gl.DEPTH_TEST);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, this.msaa.fbo);
    gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, this.scene.fbo);
    gl.blitFramebuffer(0, 0, this.width, this.height, 0, 0, this.width, this.height, gl.COLOR_BUFFER_BIT, gl.NEAREST);
    gl.activeTexture(gl.TEXTURE0);
    let p = this.use('bright');
    gl.uniform1i(p.u.uTex, 0);
    gl.bindTexture(gl.TEXTURE_2D, this.scene.tex);
    this.full(this.glow[0]);
    p = this.use('blur');
    gl.uniform1i(p.u.uTex, 0);
    for (const spread of [1, 2.4]) {
      const s = spread * Math.max(1, this.dpr);
      gl.uniform2f(p.u.uStep, s / this.glow[0].w, 0);
      gl.bindTexture(gl.TEXTURE_2D, this.glow[0].tex);
      this.full(this.glow[1]);
      gl.uniform2f(p.u.uStep, 0, s / this.glow[0].h);
      gl.bindTexture(gl.TEXTURE_2D, this.glow[1].tex);
      this.full(this.glow[0]);
    }
    p = this.use('post');
    gl.uniform1i(p.u.uTex, 0);
    gl.uniform1i(p.u.uGlow, 1);
    gl.uniform1f(p.u.uCell, Math.max(1, 2 * this.dpr));
    gl.uniform1f(p.u.uFade, fade);
    gl.uniform2f(p.u.uRes, this.width, this.height);
    gl.bindTexture(gl.TEXTURE_2D, this.scene.tex);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, this.glow[0].tex);
    gl.activeTexture(gl.TEXTURE0);
    this.full(null);
  }
}
