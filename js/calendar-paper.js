/* 일력 종이를 실제 종이처럼 휘게 그려요 (WebGL)
   3D 렌더링 그림(day1~3)을 촘촘한 그물에 입혀서, 맨 윗장이 바람에 팔락이고 찢겨 날아가게 해요
   모델과 카메라 값은 tools/calendar-3d/cal.py와 같아야 해요
   WebGL을 쓸 수 없으면 null을 돌려주고, 이때는 그림이 그대로 보여요 */
window.KK = window.KK || {};
KK.calendarPaper = function (cal, imgs) {
  const M = [0.90904, -0.40946, 0.07737, 0.4093, 0.8425, -0.35023, 0.07822, 0.35004, 0.93346]; // 일력이 놓인 각도 (cal.py의 root 행렬, 세로 줄 순서)
  const JAG = [63, 70, 61, 69, 62, 71, 62, 70, 62, 68]; // 찢긴 선의 높이 (cal.py의 J1)
  const JAGX = [-20, 10, 39, 76, 115, 151, 193, 229, 266, 300];

  const VS = `
attribute vec2 a;
uniform mat3 uM, uR; uniform vec3 uT; uniform vec4 uBox;
uniform float uTime, uWind, uLift, uRip, uDrop;
varying vec2 vUv, vP; varying float vShade, vFace;
const float P = 14.356;
float curl(float y) { return .15 * pow(max(0., (y - 190.) / 190.), 2.4); }
vec3 rest(vec2 q) { return vec3((q.x - 140.) / 100., -.03 - curl(q.y), (184. - q.y) / 100.); }
// 묶인 곳(y=66)부터 아래로 조금씩 꺾어 가며 종이를 휘어요. 길이는 늘어나지 않아요
vec3 bend(vec2 q) {
  float s = max(0., (q.y - 66.) / 100.), ds = s / 14., y = 0., z = 0., x = (q.x + 20.) / 320.;
  for (int i = 0; i < 14; i++) {
    float k = (float(i) + .5) * ds / 3.16;
    float wave = sin(k * 5. - uTime * 6.2 + x * 1.5) * .5 + .5;
    float th = uLift * k * (.55 + .75 * x) + uWind * k * (.35 + 1.15 * wave) * (.6 + .6 * x);
    y += cos(th) * ds; z += sin(th) * ds;
  }
  vec3 r = rest(q);
  if (s > 0.) { r.z = (184. - 66.) / 100. - y; r.y -= z * uDrop; }
  float c = cos(uRip), n = sin(uRip); vec2 o = vec2(-1.6, 1.2), d = r.xz - o; // 왼쪽 위를 축으로 찢겨요
  r.xz = o + vec2(c * d.x + n * d.y, -n * d.x + c * d.y);
  return r;
}
vec3 world(vec2 q) { vec3 o = uM * vec3(0., 0., -.35); return uR * (uM * bend(q) - o) + o + uT; }
vec2 proj(vec3 v) { float k = P / (v.y + P); return vec2(v.x * k / 5.4 + .5, .5 - v.z * k / 5.8); }
void main() {
  vec3 w = world(a), w0 = uM * rest(a);
  vec3 n = normalize(cross(world(a + vec2(0., 3.)) - w, world(a + vec2(3., 0.)) - w));
  vec3 n0 = normalize(cross(uM * rest(a + vec2(0., 3.)) - w0, uM * rest(a + vec2(3., 0.)) - w0));
  vec3 L = normalize(vec3(-.45, -.8, .1));
  vFace = -dot(n, normalize(w + vec3(0., P, 0.)));
  vShade = dot(n * sign(vFace), L) - dot(n0, L);
  vUv = proj(w0); vP = a;
  vec2 e = proj(w) * vec2(54., 58.) - vec2(13., 9.);   // 그림 → em 좌표
  e = (e - uBox.xy) / uBox.zw;
  gl_Position = vec4(e.x * 2. - 1., 1. - e.y * 2., clamp(w.y / 16., -.99, .99), 1.);
}`;
  const FS = `
precision highp float;
uniform sampler2D uTex; uniform float uTorn, uShadow, uAlpha, uJ[10], uJx[10];
varying vec2 vUv, vP; varying float vShade, vFace;
void main() {
  float cut = 1.;
  if (uTorn > .5) {
    float j = uJ[0];
    for (int i = 0; i < 9; i++) if (vP.x >= uJx[i]) j = mix(uJ[i], uJ[i + 1], clamp((vP.x - uJx[i]) / (uJx[i + 1] - uJx[i]), 0., 1.));
    cut = smoothstep(j - .6, j + .6, vP.y);
  }
  if (uShadow > 0.) {
    vec2 d = min(vP - vec2(-20., 60.), vec2(300., 382.) - vP);
    float s = smoothstep(0., 34., d.x) * smoothstep(0., 34., d.y);
    gl_FragColor = vec4(vec3(.33, .24, .06), 1.) * s * uShadow; return;
  }
  vec4 c = texture2D(uTex, vUv);
  if (c.a * cut < .02) discard;
  if (vFace < 0.) c.rgb = vec3(.985, .965, .92) * c.a;    // 종이 뒷면
  c.rgb *= 1. - vec3(.62, .8, 1.) * .27 * (1. - exp(-max(0., -vShade) * 1.7)); // 휘어서 생기는 따뜻한 그늘
  gl_FragColor = c * cut * uAlpha;
}`;

  const canvas = document.createElement('canvas');
  canvas.className = 'cal-paper';
  const gl = canvas.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: true });
  if (!gl) return null;
  const sh = (type, src) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return s;
  };
  const prog = gl.createProgram();
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS));
  gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    console.warn(gl.getProgramInfoLog(prog));
    return null;
  }
  gl.useProgram(prog);
  const U = (n) => gl.getUniformLocation(prog, n);
  const u = {};
  [
    'uM',
    'uR',
    'uT',
    'uBox',
    'uTime',
    'uWind',
    'uLift',
    'uRip',
    'uDrop',
    'uTorn',
    'uShadow',
    'uAlpha',
    'uJ',
    'uJx',
  ].forEach((n) => {
    u[n] = U(n);
  });

  // 그물: 종이보다 조금 넓게 만들어서 가장자리 두께까지 담아요
  const NX = 18,
    NY = 34,
    pts = [],
    idx = [];
  for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) pts.push(-32 + (344 * i) / NX, 14 + (384 * j) / NY);
  for (let j = 0; j < NY; j++)
    for (let i = 0; i < NX; i++) {
      const k = j * (NX + 1) + i;
      idx.push(k, k + 1, k + NX + 1, k + 1, k + NX + 2, k + NX + 1);
    }
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(pts), gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'a');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.uniformMatrix3fv(u.uM, false, M);
  gl.uniform1fv(u.uJ, JAG);
  gl.uniform1fv(u.uJx, JAGX);

  let tex;
  try {
    tex = imgs.map((img) => {
      const t = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      return t;
    });
  } catch (e) {
    return null;
  } // 파일을 직접 열면 브라우저가 그림 읽기를 막아요

  // 캔버스는 일력에서 화면 오른쪽 아래 끝까지 덮어요. 찢긴 종이가 그쪽으로 날아가요
  let box = [0, 0, 1, 1],
    em = 12;
  function resize() {
    const stage = cal.offsetParent;
    em = parseFloat(getComputedStyle(cal).fontSize);
    const l = -16,
      t = -10;
    const w = Math.max(46, (stage.offsetWidth - cal.offsetLeft) / em + 4) - l,
      h = Math.max(52, (stage.offsetHeight - cal.offsetTop) / em + 4) - t;
    box = [l, t, w, h];
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(w * em * dpr);
    canvas.height = Math.round(h * em * dpr);
    canvas.style.cssText = `left:${l}em;top:${t}em;width:${w}em;height:${h}em`;
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform4fv(u.uBox, box);
  }
  resize();

  const rot = (x, y, z) => {
    // 화면 기준 회전 (세로 줄 순서)
    const [a, b, c, d, e, f] = [Math.cos(x), Math.sin(x), Math.cos(y), Math.sin(y), Math.cos(z), Math.sin(z)];
    return [c * e, c * f, -d, b * d * e - a * f, b * d * f + a * e, b * c, a * d * e + b * f, a * d * f - b * e, a * c];
  };
  const ONE = rot(0, 0, 0);

  /* sheets: 아래 장부터 [{ day: 0~2번 그림, wind, lift, rip, rot:[x,y,z], move:[x,y,z], torn, alpha }] */
  function draw(time, sheets) {
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform1f(u.uTime, time);
    for (const s of sheets) {
      gl.uniform1f(u.uWind, s.wind || 0);
      gl.uniform1f(u.uLift, s.lift || 0);
      gl.uniform1f(u.uRip, s.rip || 0);
      gl.uniform1f(u.uTorn, s.torn ? 1 : 0);
      gl.uniform1f(u.uAlpha, s.alpha ?? 1);
      const up = (s.wind || 0) + (s.lift || 0);
      if (up > 0.01 && !(s.fall > 0.33)) {
        // 들린 종이가 아래 장에 드리우는 그림자
        gl.disable(gl.DEPTH_TEST);
        gl.uniform1f(u.uShadow, Math.min(0.24, up * 0.42) * (1 - Math.min(1, 3 * (s.fall || 0))));
        gl.uniform1f(u.uDrop, 0);
        gl.uniformMatrix3fv(u.uR, false, ONE);
        gl.uniform3f(u.uT, 0.05 * up, 0, -0.1 * up);
        gl.drawElements(gl.TRIANGLES, idx.length, gl.UNSIGNED_SHORT, 0);
      }
      gl.enable(gl.DEPTH_TEST);
      gl.depthFunc(gl.LEQUAL);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.uniform1f(u.uShadow, 0);
      gl.uniform1f(u.uDrop, 1);
      gl.uniformMatrix3fv(u.uR, false, s.rot ? rot(...s.rot) : ONE);
      gl.uniform3fv(u.uT, s.move || [0, 0, 0]);
      gl.bindTexture(gl.TEXTURE_2D, tex[s.day]);
      gl.drawElements(gl.TRIANGLES, idx.length, gl.UNSIGNED_SHORT, 0);
    }
  }
  return {
    canvas,
    draw,
    resize,
    get em() {
      return em;
    },
  };
};
