import { AdditiveBlending, BufferAttribute, BufferGeometry, Points, ShaderMaterial, Vector2 } from "three";
import { createStage } from "./stage";
import { SHAPES } from "./shapes";

const MORPH_SECONDS = 1.9;
const SWIRL = 0.9;

const vertexShader = /* glsl */ `
  attribute vec3 aTo;
  attribute vec3 aDir;
  attribute float aSeed;
  uniform float uMix, uTime, uSize, uPush;
  uniform vec2 uMouse;
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    float t = clamp(uMix * 1.6 - aSeed * 0.6, 0.0, 1.0);
    vec3 p = mix(position, aTo, t * t * (3.0 - 2.0 * t));
    p += aDir * sin(t * 3.14159) * ${SWIRL.toFixed(2)};
    p += aDir * sin(uTime * 1.3 + aSeed * 40.0) * 0.014;

    float g = clamp(p.x * 0.24 - p.y * 0.16 + 0.5, 0.0, 1.0);
    vec3 amber = vec3(0.96, 0.65, 0.14), coral = vec3(1.0, 0.38, 0.34), violet = vec3(0.66, 0.40, 1.0);
    vColor = g < 0.5 ? mix(amber, coral, g * 2.0) : mix(coral, violet, g * 2.0 - 1.0);

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    vec4 clip = projectionMatrix * mv;

    // particles part around the cursor
    vec2 d = clip.xy / clip.w - uMouse;
    float push = exp(-dot(d, d) * 26.0) * uPush;
    clip.xy += normalize(d + 0.0001) * push * 0.16 * clip.w;
    vColor = mix(vColor, vec3(1.0, 0.9, 0.75), push * 0.5);

    float twinkle = 0.75 + 0.25 * sin(uTime * 2.0 + aSeed * 90.0);
    vAlpha = twinkle * smoothstep(-9.5, -5.0, mv.z);
    gl_Position = clip;
    gl_PointSize = uSize * (0.6 + aSeed * 0.8) / -mv.z;
  }
`;

const fragmentShader = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.1, d) * vAlpha * 0.8;
    gl_FragColor = vec4(vColor, a);
  }
`;

export function mountParticles(host, firstShape) {
  const n = window.innerWidth < 700 ? 6000 : 11000;
  const cache = {};
  const shape = (name) => (cache[name] ??= SHAPES[name](n));

  const from = new Float32Array(n * 3);
  const dir = new Float32Array(n * 3);
  const seed = new Float32Array(n);
  for (let i = 0; i < n; i++) seed[i] = Math.random();
  for (let i = 0; i < n * 3; i++) {
    dir[i] = Math.random() * 2 - 1;
    from[i] = dir[i] * 4; // starts scattered, then assembles
  }
  const to = new Float32Array(shape(firstShape));

  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(from, 3));
  geometry.setAttribute("aTo", new BufferAttribute(to, 3));
  geometry.setAttribute("aDir", new BufferAttribute(dir, 3));
  geometry.setAttribute("aSeed", new BufferAttribute(seed, 1));

  const uniforms = {
    uMix: { value: 0 },
    uTime: { value: 0 },
    uSize: { value: 20 },
    uPush: { value: 0 },
    uMouse: { value: new Vector2(9, 9) }
  };
  const points = new Points(
    geometry,
    new ShaderMaterial({ uniforms, vertexShader, fragmentShader, transparent: true, depthWrite: false, blending: AdditiveBlending })
  );
  points.frustumCulled = false;

  let hover = false;
  const stage = createStage(host, {
    z: 6.4,
    onResize: (_, w) => {
      uniforms.uSize.value = Math.max(0.6, w / 560) * 23 * Math.min(window.devicePixelRatio || 1, 2);
    },
    onFrame: (time, dt, drag) => {
      uniforms.uTime.value = time;
      uniforms.uMix.value = stage.reduced ? 1 : Math.min(1, uniforms.uMix.value + dt / MORPH_SECONDS);
      uniforms.uPush.value += ((hover && !stage.reduced ? 1 : 0) - uniforms.uPush.value) * Math.min(1, dt * 6);
      points.rotation.y = Math.sin(time * 0.45) * 0.42 + drag.yaw;
      points.rotation.x = Math.sin(time * 0.31) * 0.12 + drag.pitch;
    }
  });
  stage.scene.add(points);

  const move = (e) => {
    const r = host.getBoundingClientRect();
    hover = e.pointerType === "mouse";
    uniforms.uMouse.value.set(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2);
  };
  const leave = () => (hover = false);
  host.addEventListener("pointermove", move);
  host.addEventListener("pointerleave", leave);
  stage.start();

  return {
    morph(name) {
      // Freeze every particle where it is now (same maths as the shader), then retarget.
      const mix = uniforms.uMix.value;
      for (let i = 0; i < n; i++) {
        const t = Math.max(0, Math.min(1, mix * 1.6 - seed[i] * 0.6));
        const e = t * t * (3 - 2 * t);
        const s = Math.sin(t * Math.PI) * SWIRL;
        for (let k = i * 3; k < i * 3 + 3; k++) from[k] += (to[k] - from[k]) * e + dir[k] * s;
      }
      to.set(shape(name));
      geometry.attributes.position.needsUpdate = true;
      geometry.attributes.aTo.needsUpdate = true;
      uniforms.uMix.value = 0;
    },
    dispose() {
      host.removeEventListener("pointermove", move);
      host.removeEventListener("pointerleave", leave);
      stage.dispose();
    }
  };
}
