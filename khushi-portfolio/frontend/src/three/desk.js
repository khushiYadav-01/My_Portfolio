import {
  ACESFilmicToneMapping,
  BoxGeometry,
  CanvasTexture,
  CapsuleGeometry,
  Color,
  CylinderGeometry,
  DirectionalLight,
  Group,
  HemisphereLight,
  InstancedMesh,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Object3D,
  PCFShadowMap,
  PlaneGeometry,
  PMREMGenerator,
  PointLight,
  SphereGeometry,
  SRGBColorSpace,
  TorusGeometry
} from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { createStage } from "./stage";
import { DEMOS, drawScreen, SCREEN_H, SCREEN_W } from "./screen";

const std = (color, roughness = 0.6, metalness = 0) => new MeshStandardMaterial({ color, roughness, metalness });
const glow = (color) => new MeshBasicMaterial({ color, toneMapped: false });

function add(parent, geometry, material, x = 0, y = 0, z = 0) {
  const m = new Mesh(geometry, material);
  m.position.set(x, y, z);
  m.castShadow = m.receiveShadow = !material.isMeshBasicMaterial;
  parent.add(m);
  return m;
}
const rounded = (w, h, d, r = 0.04, segments = r > 0.08 ? 5 : 2) => new RoundedBoxGeometry(w, h, d, segments, r);

// amber -> coral -> violet, the site's gradient
const STOPS = ["#f5a524", "#ff6a5c", "#b06cff"].map((c) => new Color(c));
function brand(t, out = new Color()) {
  const k = (((t % 1) + 1) % 1) * 3;
  const i = Math.floor(k);
  return out.copy(STOPS[i % 3]).lerp(STOPS[(i + 1) % 3], k - i);
}

const SCREEN_SCALE = 0.8;

function buildMonitor(desk) {
  const shell = std("#3b3947", 0.35, 0.6);
  add(desk, rounded(3.24, 1.94, 0.12), shell, 0, 1.68, -0.5);
  add(desk, rounded(1.2, 0.8, 0.16), shell, 0, 1.6, -0.6);
  add(desk, rounded(0.24, 0.9, 0.1), shell, 0, 0.5, -0.64);
  add(desk, rounded(1.05, 0.05, 0.6, 0.02), shell, 0, 0.03, -0.55);

  const canvas = document.createElement("canvas");
  canvas.width = SCREEN_W * SCREEN_SCALE;
  canvas.height = SCREEN_H * SCREEN_SCALE;
  // Kept in main memory: reading a GPU canvas back for every upload halves the frame rate.
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  ctx.scale(SCREEN_SCALE, SCREEN_SCALE);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 4;
  add(desk, new PlaneGeometry(3.12, 1.794), new MeshBasicMaterial({ map: texture, toneMapped: false }), 0, 1.69, -0.436);
  return { ctx, texture };
}

function buildKeyboard(desk) {
  add(desk, rounded(1.9, 0.07, 0.72, 0.03), std("#2b2935", 0.5, 0.3), -0.1, 0.05, 0.62);
  const cols = 14;
  const rows = 5;
  const keys = new InstancedMesh(rounded(0.108, 0.06, 0.108, 0.018, 1), std("#ffffff", 0.5), cols * rows);
  const o = new Object3D();
  const spot = [];
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) {
      const i = r * cols + c;
      spot.push([-0.1 + (c - (cols - 1) / 2) * 0.129, 0.36 + r * 0.129]);
      keys.setColorAt(i, brand(0.02 + (c / cols) * 0.62));
    }
  keys.castShadow = true;
  desk.add(keys);
  return (time, typing) => {
    spot.forEach(([x, z], i) => {
      // a few keys dip at a time while a command is being typed
      const hit = typing ? Math.max(0, Math.sin(time * 9 + i * 12.9898) - 0.9) * 10 : 0;
      o.position.set(x, 0.105 - hit * 0.03, z);
      o.updateMatrix();
      keys.setMatrixAt(i, o.matrix);
    });
    keys.instanceMatrix.needsUpdate = true;
  };
}

function buildTower(desk) {
  const pc = new Group();
  pc.position.set(2.3, 0, -0.25);
  desk.add(pc);
  add(pc, rounded(0.94, 1.95, 1.25, 0.06), std("#34323f", 0.35, 0.55), 0, 1.0, 0);
  add(pc, rounded(0.8, 1.8, 0.03, 0.01), std("#0d0c13", 0.25, 0.3), 0, 1.0, 0.625);
  add(pc, rounded(0.02, 1.6, 1.0, 0.008), std("#0d0c13", 0.12, 0.4), -0.47, 1.02, 0);
  const strips = [0, 1, 2].map((i) => add(pc, rounded(0.012, 0.05, 0.8, 0.005), glow("#fff"), -0.485, 0.55 + i * 0.45, 0));

  const blade = new BoxGeometry(0.075, 0.185, 0.012);
  blade.translate(0, 0.125, 0);
  const fans = [0, 1, 2].map((i) => {
    const fan = new Group();
    fan.position.set(0, 0.42 + i * 0.58, 0.655);
    pc.add(fan);
    const ring = add(fan, new TorusGeometry(0.255, 0.02, 12, 48), glow("#fff"));
    const rotor = new Group();
    fan.add(rotor);
    const mat = new MeshStandardMaterial({ color: "#8d86a3", roughness: 0.4, emissive: "#fff", emissiveIntensity: 0.28 });
    for (let b = 0; b < 7; b++) {
      const m = add(rotor, blade, mat);
      m.rotation.set(0, 0.5, (b / 7) * Math.PI * 2, "ZYX");
    }
    const hub = add(fan, new CylinderGeometry(0.06, 0.06, 0.05, 24), std("#1c1a24", 0.3, 0.5));
    hub.rotation.x = Math.PI / 2;
    return { ring, rotor, mat };
  });

  return (time) => {
    fans.forEach((f, i) => {
      f.rotor.rotation.z = -time * 5 - i;
      brand(time * 0.08 + i * 0.22 + 0.05, f.ring.material.color);
      f.mat.emissive.copy(f.ring.material.color);
    });
    strips.forEach((s, i) => brand(time * 0.08 + i * 0.22 + 0.05, s.material.color));
  };
}

// A small desk robot on a pile of books. Its head follows the visitor's cursor.
function buildRobot(desk) {
  const x = -2.25;
  [["#b4472f", 0.98, 0.1], ["#e0a03a", 0.9, -0.08], ["#6d4bb5", 0.94, 0.05]].forEach(([c, w, turn], i) => {
    const book = new Group();
    book.position.set(x, 0.09 + i * 0.165, -0.1);
    book.rotation.y = turn;
    desk.add(book);
    add(book, rounded(w, 0.15, 0.72, 0.02), std(c, 0.7));
    add(book, new BoxGeometry(w - 0.08, 0.1, 0.02), std("#f3ead8", 0.9), 0.02, 0, 0.355);
  });

  const bot = new Group();
  bot.position.set(x, 0.5, -0.1);
  desk.add(bot);
  const white = std("#f1ece6", 0.35, 0.05);
  const dark = std("#191722", 0.25, 0.2);
  add(bot, rounded(0.46, 0.4, 0.34, 0.13), white, 0, 0.27, 0);
  [-0.12, 0.12].forEach((fx) => add(bot, new CapsuleGeometry(0.065, 0.07, 6, 16), dark, fx, 0.07, 0.03));
  const heart = add(bot, new SphereGeometry(0.035, 16, 16), glow("#f5a524"), 0, 0.3, 0.165);
  const arms = [-1, 1].map((s) => {
    const arm = new Group();
    arm.position.set(s * 0.26, 0.4, 0);
    bot.add(arm);
    add(arm, new CapsuleGeometry(0.05, 0.17, 6, 16), white, s * 0.02, -0.11, 0);
    return arm;
  });

  const head = new Group();
  head.position.set(0, 0.5, 0);
  bot.add(head);
  add(head, rounded(0.72, 0.54, 0.5, 0.18), white, 0, 0.27, 0);
  add(head, rounded(0.58, 0.38, 0.06, 0.03), dark, 0, 0.27, 0.235);
  const eyes = [-0.13, 0.13].map((ex) => add(head, new CapsuleGeometry(0.04, 0.05, 6, 16), glow("#5ff0dc"), ex, 0.28, 0.262));
  const smile = add(head, new TorusGeometry(0.05, 0.012, 8, 20, Math.PI), glow("#5ff0dc"), 0, 0.185, 0.268);
  smile.rotation.z = Math.PI;
  add(head, new CylinderGeometry(0.012, 0.012, 0.16, 8), dark, 0, 0.6, 0);
  const tip = add(head, new SphereGeometry(0.045, 16, 16), glow("#ff6a5c"), 0, 0.7, 0);

  return (time, look) => {
    head.rotation.y = look.x * 0.75 + 0.25;
    head.rotation.x = -look.y * 0.32;
    head.position.y = 0.5 + Math.sin(time * 2) * 0.012;
    const blink = time % 3.8 > 3.66 ? 0.12 : 1;
    eyes.forEach((e) => (e.scale.y = blink));
    const wave = Math.max(0, Math.sin(time * 0.7)) ** 4;
    arms[0].rotation.z = -0.12 - wave * (2.3 + Math.sin(time * 11) * 0.28);
    arms[1].rotation.z = 0.12;
    heart.scale.setScalar(1 + Math.sin(time * 3) * 0.15);
    brand(time * 0.15 + 0.4, tip.material.color);
  };
}

export function mountDesk(host, first, motion) {
  const rig = new Group();
  const desk = new Group();
  desk.position.y = -1.08;
  rig.add(desk);

  add(desk, rounded(6.1, 0.14, 2.5, 0.06), std("#4a3040", 0.55, 0.05), 0, -0.07, 0.12);
  const led = add(desk, rounded(5.8, 0.025, 0.02, 0.01), glow("#ff6a5c"), 0, -0.1, 1.375);
  add(desk, rounded(3.5, 0.016, 1.0, 0.008), std("#1c1a26", 0.9), 0.22, 0.01, 0.62);
  const mouse = add(desk, new SphereGeometry(0.14, 32, 24), std("#f1ece6", 0.35), 1.35, 0.03, 0.62);
  mouse.scale.set(0.8, 0.6, 1.3);
  const mug = new Group();
  mug.position.set(-1.38, 0, 0.75);
  desk.add(mug);
  add(mug, new CylinderGeometry(0.15, 0.13, 0.32, 32), std("#ff7a5c", 0.4), 0, 0.17, 0);
  add(mug, new CylinderGeometry(0.128, 0.128, 0.01, 32), std("#2b160d", 0.2), 0, 0.327, 0);
  add(mug, new TorusGeometry(0.085, 0.022, 12, 24), std("#ff7a5c", 0.4), -0.16, 0.17, 0);

  const monitor = buildMonitor(desk);
  const keyboard = buildKeyboard(desk);
  const tower = buildTower(desk);
  const robot = buildRobot(desk);

  let demo = first;
  let shown = 0; // seconds the current demo has been on screen
  let drawn = -1;
  let frames = 0;
  let distance = 12;
  const paint = (t) => {
    drawScreen(monitor.ctx, demo, t);
    monitor.texture.needsUpdate = true;
  };

  const pointer = { x: 0, y: 0 };
  const look = { x: 0, y: 0 };

  const stage = createStage(host, {
    fov: 26,
    minPitch: -0.12,
    maxPitch: 0.42,
    spring: false,
    onResize: (_, w, h) => {
      distance = Math.max(3.05 / (Math.tan((13 * Math.PI) / 180) * (w / h)), 9) + 0.9;
    },
    onFrame: (time, dt, drag) => {
      const follow = Math.min(1, dt * 5);
      look.x += (pointer.x - look.x) * follow;
      look.y += (pointer.y - look.y) * follow;
      rig.rotation.y = -0.3 + look.x * 0.2 + Math.sin(time * 0.5) * 0.07 + drag.yaw;
      rig.rotation.x = 0.2 - look.y * 0.07 + drag.pitch;
      // step back when the long desk points towards the camera
      stage.camera.position.z = distance + Math.abs(Math.sin(rig.rotation.y + 0.3)) * 3.4;
      rig.position.y = Math.sin(time * 0.9) * 0.04;

      if (stage.still) {
        if (drawn !== demo) paint(99);
        drawn = demo;
      } else {
        shown += dt;
        const tick = Math.floor(shown * 15);
        if (tick !== drawn) paint(shown);
        drawn = tick;
      }
      keyboard(time, !stage.still && shown * 26 < DEMOS[demo].cmd.length);
      tower(time);
      robot(time, look);
      brand(time * 0.08 + 0.2, led.material.color);
      // The light turns with the desk, so shadows only change when the robot moves.
      if (frames++ % 8 === 0) stage.renderer.shadowMap.needsUpdate = true;
    }
  });
  stage.setMotion(motion);

  const { renderer, scene } = stage;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.type = PCFShadowMap;
  const pmrem = new PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const env = pmrem.fromScene(room, 0.04);
  scene.environment = env.texture;
  scene.environmentIntensity = 0.42;

  const key = new DirectionalLight("#ffe2c2", 2.3);
  key.position.set(-3, 6, 5);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  Object.assign(key.shadow.camera, { left: -4.5, right: 4.5, top: 4, bottom: -4 });
  key.shadow.radius = 5;
  key.shadow.bias = -0.0006;
  key.shadow.normalBias = 0.02;
  const rim = new PointLight("#a35cff", 26, 12);
  rim.position.set(4, 2.4, -2.6);
  const spill = new PointLight("#ff9a6b", 3.2, 4); // light from the screen onto the desk
  spill.position.set(0, 1.1, 0.8);
  desk.add(spill);
  rig.add(key, key.target);
  scene.add(rig, rim, new HemisphereLight("#d9c8ff", "#3a1d24", 0.7));

  // The scene follows the cursor anywhere on the page, not just over the canvas.
  const onPointer = (e) => {
    if (e.pointerType !== "mouse") return;
    const r = host.getBoundingClientRect();
    pointer.x = Math.max(-1, Math.min(1, (e.clientX - r.left - r.width / 2) / (window.innerWidth / 2)));
    pointer.y = Math.max(-1, Math.min(1, -(e.clientY - r.top - r.height / 2) / (window.innerHeight / 2)));
  };
  window.addEventListener("pointermove", onPointer, { passive: true });
  stage.start();

  return {
    show(name) {
      demo = name;
      shown = 0;
      drawn = -1;
    },
    setMotion(on) {
      shown = 0;
      drawn = -1;
      stage.setMotion(on);
    },
    dispose() {
      window.removeEventListener("pointermove", onPointer);
      monitor.texture.dispose();
      env.dispose();
      room.dispose();
      pmrem.dispose();
      stage.dispose();
    }
  };
}
