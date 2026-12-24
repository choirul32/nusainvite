/* Permukaan telaga: lukisan latar yang beriak. Tiap sentuhan menjadi cincin gelombang yang membiaskan gambar. */

const VERTEKS = 'attribute vec2 a; void main(){ gl_Position = vec4(a, 0., 1.); }';
const PIKSEL = `precision highp float;
uniform sampler2D g; uniform vec2 l; uniform float rasio, t; uniform vec3 d[10];
void main(){
  vec2 p = vec2(gl_FragCoord.x, l.y - gl_FragCoord.y);
  float air = smoothstep(.455, .52, p.y / l.y);
  float dekat = mix(.35, 1., clamp((p.y / l.y - .45) / .55, 0., 1.));
  vec2 geser = vec2(sin(p.y * .055 / dekat + t * 1.1) * 2.2 + sin(p.y * .13 + t * 1.9) * .9, cos(p.x * .02 + t * .8) * 1.2) * dekat;
  float kilau = 0.;
  for (int i = 0; i < 10; i++) {
    float umur = t - d[i].z;
    if (umur < 0. || umur > 4.) continue;
    vec2 a = (p - d[i].xy) * vec2(1., 1.9);
    float j = length(a) + .001;
    float r = umur * l.x * .34;
    float lebar = l.x * .055;
    float w = exp(-pow((j - r) / lebar, 2.)) * exp(-umur * 1.15);
    float s = sin((j - r) / lebar * 3.4) * w;
    geser += a / j * s * l.x * .028;
    kilau += s;
  }
  vec2 q = p + geser * air;
  float lr = l.x / l.y;
  vec2 uv = lr > rasio ? vec2(q.x / l.x, .5 + (q.y / l.y - .5) * rasio / lr) : vec2(.5 + (q.x / l.x - .5) * lr / rasio, q.y / l.y);
  gl_FragColor = vec4(texture2D(g, clamp(uv, 0.002, .998)).rgb + kilau * air * vec3(.17, .15, .13), 1.);
}`;

export class Air {
  private gl: WebGLRenderingContext | null;
  private prog: WebGLProgram | null = null;
  private tetes = new Float32Array(30).fill(-99);
  private n = 0;
  siap = false;

  constructor(private kanvas: HTMLCanvasElement, im: HTMLImageElement) {
    const gl = kanvas.getContext('webgl', { alpha: false, antialias: false });
    this.gl = gl;
    if (!gl) return;
    const p = gl.createProgram();
    for (const [jenis, isi] of [[gl.VERTEX_SHADER, VERTEKS], [gl.FRAGMENT_SHADER, PIKSEL]] as const) {
      const s = gl.createShader(jenis);
      if (!s) return;
      gl.shaderSource(s, isi); gl.compileShader(s); gl.attachShader(p, s);
    }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return;
    gl.useProgram(p);
    this.prog = p;
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const a = gl.getAttribLocation(p, 'a');
    gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im);
    gl.uniform1f(gl.getUniformLocation(p, 'rasio'), im.naturalWidth / im.naturalHeight);
    this.siap = true;
  }

  /** Titik dalam piksel kanvas, waktu dalam detik. */
  jatuhkan(x: number, y: number, t: number) { this.tetes.set([x, y, t], (this.n++ % 10) * 3); }

  gambar(t: number) {
    const { gl, prog } = this;
    if (!gl || !prog) return;
    gl.viewport(0, 0, this.kanvas.width, this.kanvas.height);
    gl.uniform2f(gl.getUniformLocation(prog, 'l'), this.kanvas.width, this.kanvas.height);
    gl.uniform1f(gl.getUniformLocation(prog, 't'), t);
    gl.uniform3fv(gl.getUniformLocation(prog, 'd'), this.tetes);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  lepas() { if (this.gl && this.prog) this.gl.deleteProgram(this.prog); this.siap = false; }
}
