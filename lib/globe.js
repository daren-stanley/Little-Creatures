// Little Creatures v0.8: the snow globe. In the Christmas world your room sits inside a glass dome: a half-sphere stretched to fit
// your room (as wide as the floor, as high as the ceiling), almost invisible face-on and catching the light where the glass curves
// away from you, with a couple of soft window reflections and a gold rim where it meets the floor. When you shake the globe the glass
// shimmers with a rainbow sheen for a few seconds.
import * as THREE from 'three';

const VERT = `
varying vec3 vN; varying vec3 vV; varying vec3 vO;
void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); vO = normal;
  gl_Position = projectionMatrix * mv;
}`;
const FRAG = `
uniform float uShake; uniform float uTime; uniform float uOn;
varying vec3 vN; varying vec3 vV; varying vec3 vO;
void main() {
  float f = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), 2.6);           // the glass shows where it curves away from you
  vec3 o = normalize(vO);
  float win = smoothstep(0.86, 0.97, dot(o, normalize(vec3(-0.55, 0.45, 0.7))));   // a window's reflection
  win += 0.6 * smoothstep(0.9, 0.985, dot(o, normalize(vec3(0.7, 0.35, -0.6))));
  float band = smoothstep(0.0, 0.02, o.y) * (1.0 - smoothstep(0.02, 0.09, o.y));   // a brighter line low down, where it meets the base
  vec3 col = vec3(0.82, 0.9, 1.0);
  float a = 0.015 + f * 0.3 + win * 0.16 + band * 0.12;
  if (uShake > 0.0) {   // a rainbow sheen running round the glass
    float h = fract(atan(o.z, o.x) / 6.2832 + o.y * 0.7 - uTime * 0.25);
    vec3 rb = 0.5 + 0.5 * cos(6.2832 * (h + vec3(0.0, 0.33, 0.67)));
    col = mix(col, rb, 0.6 * uShake); a += uShake * (0.012 + f * 0.22);   // mostly at the curving edges, so the room stays clear
  }
  gl_FragColor = vec4(col, a * uOn);
}`;

export function createDome() {
  const group = new THREE.Group(); group.visible = false;
  const mat = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms: { uShake: { value: 0 }, uTime: { value: 0 }, uOn: { value: 1 } },
    transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.NormalBlending });
  const glass = new THREE.Mesh(new THREE.SphereGeometry(1, 72, 24, 0, Math.PI * 2, 0, Math.PI / 2), mat);
  glass.renderOrder = 6; group.add(glass);
  // the gold rim of the base, flat on the floor
  const rim = new THREE.Mesh(new THREE.RingGeometry(0.985, 1.0, 96).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xe0b85a, transparent: true, opacity: 0.55, depthWrite: false, side: THREE.DoubleSide }));
  rim.position.y = 0.004; rim.renderOrder = 6; group.add(rim);
  const S = { shake: 0 };
  // fit it to the room: centre (x, z), half-widths, height
  function fit(cx, cz, rx, rz, h) {
    group.position.set(cx, 0, cz);
    glass.scale.set(rx, h, rz); rim.scale.set(rx, 1, rz);
  }
  function update(dt, t) {
    S.shake = Math.max(0, S.shake - dt / 4);
    mat.uniforms.uShake.value = S.shake * S.shake * (3 - 2 * S.shake); mat.uniforms.uTime.value = t;
  }
  return { group, fit, update, shake() { S.shake = 1; }, glass, rim, state: S };
}
