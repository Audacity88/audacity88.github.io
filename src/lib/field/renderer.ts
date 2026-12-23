import { AGENT_RADIUS, GATE_RADIUS, type Kind } from './forms';

export interface FieldForm { data: Float32Array; kind: Kind }

export interface Frame {
  /** Index of the form on screen, and how far it has turned into the next one. */
  index: number;
  mix: number;
  time: number;
  yaw: number;
  pitch: number;
  scale: number;
  /** Offset of the form's centre in clip space. */
  shiftX: number;
  shiftY: number;
  pointerX: number;
  pointerY: number;
  pointerForce: number;
  gate: number;
  hits: number;
  /** Colour class to keep lit, or -1 for all. */
  focus: number;
  opacity: number;
  colours: Float32Array;
  additive: boolean;
}

const CAMERA = 5;
const LENS = 1 / Math.tan((20 * Math.PI) / 180);

const VERTEX = `
precision highp float;
attribute vec4 a_from, a_to, a_seed;
uniform float u_mix, u_time, u_kindA, u_kindB, u_gate, u_hits, u_size, u_aspect, u_focus, u_scale, u_opacity;
uniform vec2 u_turn, u_shift;
uniform vec3 u_pointer;
uniform vec3 u_colours[4];
varying vec4 v_colour;

bool is(float a, float b) { return abs(a - b) < .5; }

// Returns the position and tone of a particle at rest in one form.
vec4 settle(vec4 p, float kind) {
  float colour = floor(p.w);
  float f = fract(p.w);
  if (is(kind, 1.)) {
    p.xyz += .035 * sin(p.zxy * 3. + u_time * vec3(.31, .27, .23) + f * 6.28);
  } else if (is(kind, 2.) && is(colour, 3.)) {
    // Actions leave each agent. A closed gate stops them; a yes lets them through.
    float t = fract(f + u_time * .09);
    float open = mix(${AGENT_RADIUS.toFixed(2)}, 2.5, t);
    float shut = min(open, ${(GATE_RADIUS - 0.04).toFixed(2)} - f * .16);
    p.xyz *= vec3(1., 1. + .6 * u_gate * t, 1.);
    p.xz *= mix(shut, open, u_gate);
    p.w = u_gate > .5 ? 1.5 : 2.5;
  } else if (is(kind, 3.)) {
    float r = length(p.xz);
    float wave = sin(r * 13. - u_time * 2.6) * exp(-r * 1.1) * .24 + sin(r * 5. - u_time * 1.1) * .05;
    p.y += p.y > .2 ? .05 * sin(u_time * 2.6) : wave;
  } else if (is(kind, 4.)) {
    float hit = step(f, u_hits);
    p.z += (1. - hit) * (.42 + .1 * sin(u_time + f * 40.));
    p.w = hit > .5 ? 1.5 : 2.5;
  }
  return p;
}

void main() {
  vec4 a = settle(a_from, u_kindA);
  vec4 b = settle(a_to, u_kindB);
  // Particles leave one after another, so the change reads as a flock and not a crossfade.
  float m = clamp(u_mix * 1.55 - a_seed.x * .55, 0., 1.);
  m = m * m * (3. - 2. * m);
  vec3 p = mix(a.xyz, b.xyz, m);
  float loose = sin(m * 3.14159);
  vec3 q = p * 1.7 + a_seed.yzw * 1.4 + u_time * .12;
  p += loose * .42 * vec3(sin(q.y * 2.1) + cos(q.z * 1.3), sin(q.z * 1.9) + cos(q.x * 1.6), sin(q.x * 2.3) + cos(q.y * 1.1));
  p += (a_seed.yzw - .5) * .012;

  float cy = cos(u_turn.x), sy = sin(u_turn.x), cp = cos(u_turn.y), sp = sin(u_turn.y);
  p = vec3(cy * p.x + sy * p.z, p.y, cy * p.z - sy * p.x);
  p = vec3(p.x, cp * p.y - sp * p.z, sp * p.y + cp * p.z) * u_scale;
  float depth = ${CAMERA.toFixed(1)} - p.z;
  vec2 ndc = vec2(p.x / u_aspect, p.y) * ${LENS.toFixed(5)} / depth + u_shift;

  // The pointer parts the field and stirs it.
  vec2 d = (ndc - u_pointer.xy) * vec2(u_aspect, 1.);
  float near = exp(-dot(d, d) * 26.) * u_pointer.z;
  vec2 away = d / (length(d) + .02);
  ndc += (away * .11 + vec2(-away.y, away.x) * .07) * near / vec2(u_aspect, 1.);

  gl_Position = vec4(ndc, 0., 1.);
  gl_PointSize = u_size * (.65 + a_seed.y * .8) * (5. / depth) * (1. + near * .9);

  float tone = m < .5 ? a.w : b.w;
  float colour = floor(tone);
  vec3 c = is(colour, 0.) ? u_colours[0] : is(colour, 1.) ? u_colours[1] : is(colour, 2.) ? u_colours[2] : u_colours[3];
  float lit = u_focus < -.5 || is(colour, u_focus) ? 1. : .16;
  float fog = clamp(1.25 - (depth - 4.) * .32, .3, 1.);
  v_colour = vec4(c, u_opacity * lit * fog * (.55 + .45 * a_seed.z));
}`;

const FRAGMENT = `
precision mediump float;
varying vec4 v_colour;
void main() {
  float r = length(gl_PointCoord - .5) * 2.;
  float a = v_colour.a * (1. - smoothstep(.45, 1., r));
  if (a < .004) discard;
  gl_FragColor = vec4(v_colour.rgb * a, a);
}`;

const UNIFORMS = ['u_mix', 'u_time', 'u_kindA', 'u_kindB', 'u_gate', 'u_hits', 'u_size', 'u_aspect', 'u_focus', 'u_scale', 'u_opacity', 'u_turn', 'u_shift', 'u_pointer', 'u_colours'] as const;

export class FieldRenderer {
  private readonly gl: WebGLRenderingContext;
  private readonly buffers: WebGLBuffer[] = [];
  private readonly at: Record<(typeof UNIFORMS)[number], WebGLUniformLocation | null>;
  private kinds: Kind[] = [];
  private width = 1;
  private height = 1;
  private ratio = 1;
  /** Share of the particles to draw. Lowered on slow devices. */
  share = 1;

  constructor(private readonly canvas: HTMLCanvasElement, private readonly count: number, seeds: Float32Array) {
    const gl = canvas.getContext('webgl', { alpha: true, antialias: false, depth: false, premultipliedAlpha: true, powerPreference: 'high-performance' });
    if (!gl) throw new Error('WebGL is unavailable.');
    this.gl = gl;
    const program = gl.createProgram();
    for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
      const shader = gl.createShader(type);
      if (!shader) throw new Error('WebGL could not create a shader.');
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader) ?? 'Shader error');
      gl.attachShader(program, shader);
    }
    ['a_from', 'a_to', 'a_seed'].forEach((name, i) => gl.bindAttribLocation(program, i, name));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) ?? 'Link error');
    gl.useProgram(program);
    this.at = Object.fromEntries(UNIFORMS.map((name) => [name, gl.getUniformLocation(program, name)])) as typeof this.at;

    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, seeds, gl.STATIC_DRAW);
    gl.vertexAttribPointer(2, 4, gl.FLOAT, false, 0, 0);
    for (const i of [0, 1, 2]) gl.enableVertexAttribArray(i);
    gl.enable(gl.BLEND);
    gl.clearColor(0, 0, 0, 0);
  }

  setForm(index: number, form: FieldForm) {
    const { gl } = this;
    this.buffers[index] ??= gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.buffers[index]);
    gl.bufferData(gl.ARRAY_BUFFER, form.data, gl.STATIC_DRAW);
    this.kinds[index] = form.kind;
  }

  resize(width: number, height: number, ratio: number) {
    this.width = width;
    this.height = height;
    this.ratio = ratio;
    this.canvas.width = Math.round(width * ratio);
    this.canvas.height = Math.round(height * ratio);
    this.gl.viewport(0, 0, this.canvas.width, this.canvas.height);
  }

  draw(f: Frame) {
    const { gl, at } = this;
    const next = Math.min(f.index + 1, this.buffers.length - 1);
    [f.index, next].forEach((form, slot) => {
      gl.bindBuffer(gl.ARRAY_BUFFER, this.buffers[form]);
      gl.vertexAttribPointer(slot, 4, gl.FLOAT, false, 0, 0);
    });
    gl.blendFunc(gl.ONE, f.additive ? gl.ONE : gl.ONE_MINUS_SRC_ALPHA);
    gl.uniform1f(at.u_mix, f.mix);
    gl.uniform1f(at.u_time, f.time);
    gl.uniform1f(at.u_kindA, this.kinds[f.index]);
    gl.uniform1f(at.u_kindB, this.kinds[next]);
    gl.uniform1f(at.u_gate, f.gate);
    gl.uniform1f(at.u_hits, f.hits);
    // Fewer or smaller-screen particles are drawn larger, so the forms keep their weight.
    gl.uniform1f(at.u_size, this.ratio * Math.min(2.6, 1.15 * Math.sqrt(this.height / 800)) / Math.sqrt(this.share));
    gl.uniform1f(at.u_aspect, this.width / this.height);
    gl.uniform1f(at.u_focus, f.focus);
    gl.uniform1f(at.u_scale, f.scale);
    gl.uniform1f(at.u_opacity, f.opacity);
    gl.uniform2f(at.u_turn, f.yaw, f.pitch);
    gl.uniform2f(at.u_shift, f.shiftX, f.shiftY);
    gl.uniform3f(at.u_pointer, f.pointerX, f.pointerY, f.pointerForce);
    gl.uniform3fv(at.u_colours, f.colours);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.POINTS, 0, Math.floor(this.count * this.share));
  }
}

/** The same projection as the vertex shader, for placing HTML over a form. Returns clip space. */
export function project(point: readonly [number, number, number], f: Pick<Frame, 'yaw' | 'pitch' | 'scale' | 'shiftX' | 'shiftY'>, aspect: number): [number, number] {
  const [x, y, z] = point;
  const [cy, sy, cp, sp] = [Math.cos(f.yaw), Math.sin(f.yaw), Math.cos(f.pitch), Math.sin(f.pitch)];
  const x1 = (cy * x + sy * z) * f.scale;
  const z1 = cy * z - sy * x;
  const y2 = (cp * y - sp * z1) * f.scale;
  const z2 = (sp * y + cp * z1) * f.scale;
  const lens = LENS / (CAMERA - z2);
  return [(x1 * lens) / aspect + f.shiftX, y2 * lens + f.shiftY];
}
