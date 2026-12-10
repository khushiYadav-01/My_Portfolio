import {
  AdditiveBlending,
  BackSide,
  BufferAttribute,
  BufferGeometry,
  Color,
  DoubleSide,
  Group,
  Line,
  Mesh,
  MeshBasicMaterial,
  Points,
  PointsMaterial,
  QuadraticBezierCurve3,
  RingGeometry,
  CircleGeometry,
  ShaderMaterial,
  SphereGeometry,
  Vector3
} from "three";
import { createStage } from "./stage";
import { LAND_BITS, LAND_COUNT } from "./land";

const RAD = Math.PI / 180;
const HOME = [12.97, 77.59]; // Bengaluru
const CITIES = [
  [37.77, -122.42], [40.71, -74.0], [51.5, -0.12], [52.52, 13.4], [1.35, 103.82],
  [35.68, 139.69], [-33.87, 151.2], [25.2, 55.27], [-1.29, 36.82], [28.61, 77.2]
];

const at = (lat, lng, r = 1) =>
  new Vector3(Math.cos(lat * RAD) * Math.sin(lng * RAD), Math.sin(lat * RAD), Math.cos(lat * RAD) * Math.cos(lng * RAD)).multiplyScalar(r);

function landPoints() {
  const bits = atob(LAND_BITS);
  const golden = 180 * (3 - Math.sqrt(5));
  const pos = [];
  const col = [];
  const home = at(...HOME);
  const near = new Color("#ffa62b");
  const far = new Color("#a583ff");
  const c = new Color();
  for (let i = 0; i < LAND_COUNT; i++) {
    if (!(bits.charCodeAt(i >> 3) & (1 << (i & 7)))) continue;
    const p = at(Math.asin(1 - (2 * (i + 0.5)) / LAND_COUNT) / RAD, (i * golden) % 360);
    pos.push(p.x, p.y, p.z);
    c.copy(near).lerp(far, Math.max(0, Math.min(1, (p.distanceTo(home) - 0.3) / 0.5))); // warmer closer to home
    col.push(c.r, c.g, c.b);
  }
  const g = new BufferGeometry();
  g.setAttribute("position", new BufferAttribute(new Float32Array(pos), 3));
  g.setAttribute("color", new BufferAttribute(new Float32Array(col), 3));
  return g;
}

function makeArc(city) {
  const a = at(...city);
  const b = at(...HOME);
  const lift = 1 + a.distanceTo(b) * 0.55;
  const mid = a.clone().add(b).normalize().multiplyScalar(lift);
  const g = new BufferGeometry().setFromPoints(new QuadraticBezierCurve3(a, mid, b).getPoints(80));
  g.setAttribute("aT", new BufferAttribute(Float32Array.from({ length: 81 }, (_, i) => i / 80), 1));
  return new Line(
    g,
    new ShaderMaterial({
      uniforms: { uHead: { value: -1 } },
      vertexShader: `attribute float aT; varying float vT; void main(){ vT = aT; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: `uniform float uHead; varying float vT; void main(){
        float d = uHead - vT;
        float a = d < 0.0 ? 0.0 : smoothstep(0.5, 0.0, d);
        gl_FragColor = vec4(mix(vec3(0.69,0.42,1.0), vec3(1.0,0.75,0.4), a), a); }`,
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending
    })
  );
}

// onLabel(x, y, visible) reports where Bengaluru is on screen.
export function mountGlobe(host, onLabel) {
  const world = new Group(); // pitch
  const globe = new Group(); // yaw
  world.add(globe);

  const dots = new Points(
    landPoints(),
    new PointsMaterial({ size: 0.0175, vertexColors: true, transparent: true, opacity: 0.95, depthWrite: false })
  );
  const core = new Mesh(new SphereGeometry(0.99, 64, 48), new MeshBasicMaterial({ color: "#0a0912" }));
  const halo = new Mesh(
    new SphereGeometry(1.16, 64, 48),
    new ShaderMaterial({
      vertexShader: `varying vec3 vN; varying vec3 vV; void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0); vN = normalize(normalMatrix * normal); vV = normalize(mv.xyz); gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `varying vec3 vN; varying vec3 vV; void main(){
        float f = pow(clamp(dot(vN, vV), 0.0, 1.0), 2.6) * 1.5;
        vec3 c = mix(vec3(0.55,0.36,0.96), vec3(1.0,0.5,0.3), clamp(vN.x * 0.6 + 0.4, 0.0, 1.0));
        gl_FragColor = vec4(c, f); }`,
      side: BackSide,
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending
    })
  );
  globe.add(core, dots);

  // beacon
  const beacon = new Group();
  beacon.position.copy(at(...HOME, 1.004));
  beacon.lookAt(at(...HOME, 2));
  const mat = () => new MeshBasicMaterial({ color: "#ffc46b", transparent: true, side: DoubleSide, depthWrite: false });
  const rings = [0, 1].map(() => new Mesh(new RingGeometry(0.9, 1, 48), mat()));
  beacon.add(new Mesh(new CircleGeometry(0.014, 24), mat()), ...rings);
  globe.add(beacon);

  const arcs = CITIES.map((c, i) => ({ line: makeArc(c), t: -i * 0.8 }));
  arcs.forEach((a) => globe.add(a.line));

  // stars
  const starPos = new Float32Array(900 * 3);
  for (let i = 0; i < 900; i++) {
    starPos[i * 3] = (Math.random() - 0.5) * 26;
    starPos[i * 3 + 1] = (Math.random() - 0.5) * 12;
    starPos[i * 3 + 2] = -3 - Math.random() * 8;
  }
  const starGeo = new BufferGeometry();
  starGeo.setAttribute("position", new BufferAttribute(starPos, 3));
  const stars = new Points(starGeo, new PointsMaterial({ color: "#e9e2ff", size: 0.028, transparent: true, opacity: 0.7 }));

  let burst = 0;
  const v = new Vector3();
  const n = new Vector3();

  const stage = createStage(host, {
    z: 5,
    fov: 30,
    maxPitch: 0.5,
    onResize: (camera, w) => {
      // Keep the whole width of the globe in view on phones; crop it into a horizon on desktop.
      camera.position.z = w < 700 ? 5.4 : 4.4;
      world.position.y = w < 700 ? -0.2 : -0.28;
    },
    onFrame: (time, dt, drag) => {
      globe.rotation.y = -HOME[1] * RAD + Math.sin(time * 0.16) * 0.55 + drag.yaw;
      world.rotation.x = -0.04 + drag.pitch;
      stars.rotation.z = time * 0.004;

      burst = Math.max(0, burst - dt / 2.5);
      arcs.forEach((a) => {
        a.t += dt * (burst > 0 ? 1.1 : 0.45);
        if (a.t > 1.6) a.t = -0.5 - Math.random() * 3;
        a.line.material.uniforms.uHead.value = stage.reduced ? 1 : a.t;
      });
      rings.forEach((r, i) => {
        const p = stage.reduced ? 0.4 + i * 0.3 : (time * (0.45 + burst) + i * 0.5) % 1;
        r.scale.setScalar(0.02 + p * (0.1 + burst * 0.25));
        r.material.opacity = 1 - p;
      });

      world.updateMatrixWorld();
      beacon.getWorldPosition(v);
      n.copy(v).sub(world.position).normalize();
      const facing = n.dot(stage.camera.position.clone().sub(v).normalize()) > 0.1;
      v.project(stage.camera);
      onLabel(((v.x + 1) / 2) * host.clientWidth, ((1 - v.y) / 2) * host.clientHeight, facing);
    }
  });
  world.add(halo);
  stage.scene.add(stars, world);
  stage.start();

  return {
    // Every signal fires at once when a message has been sent.
    celebrate() {
      burst = 1;
      arcs.forEach((a) => (a.t = 0));
    },
    dispose: stage.dispose
  };
}
