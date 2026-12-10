import { PerspectiveCamera, Scene, WebGLRenderer } from "three";

// Shared WebGL setup: sizing, drag-to-rotate, pausing off screen and cleanup.
// Throws if WebGL is unavailable, so callers can keep their static fallback.
export function createStage(host, { fov = 35, z = 7, maxPitch = 0.7, onFrame, onResize }) {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const renderer = new WebGLRenderer({ alpha: true, antialias: true, powerPreference: "high-performance" });
  const scene = new Scene();
  const camera = new PerspectiveCamera(fov, 1, 0.1, 100);
  camera.position.z = z;
  host.appendChild(renderer.domElement);

  const drag = { yaw: 0, pitch: 0, active: false, x: 0, y: 0 };

  const resize = () => {
    const w = host.clientWidth;
    const h = host.clientHeight;
    if (!w || !h) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h);
    camera.aspect = w / h;
    onResize?.(camera, w, h);
    camera.updateProjectionMatrix();
  };
  const ro = new ResizeObserver(resize);
  ro.observe(host);

  const down = (e) => {
    drag.active = true;
    drag.x = e.clientX;
    drag.y = e.clientY;
    host.setPointerCapture?.(e.pointerId);
  };
  const move = (e) => {
    if (!drag.active) return;
    drag.yaw += (e.clientX - drag.x) * 0.008;
    drag.pitch = Math.max(-maxPitch, Math.min(maxPitch, drag.pitch + (e.clientY - drag.y) * 0.006));
    drag.x = e.clientX;
    drag.y = e.clientY;
  };
  const up = () => {
    drag.active = false;
    drag.yaw = Math.atan2(Math.sin(drag.yaw), Math.cos(drag.yaw)); // shortest way back
  };
  host.addEventListener("pointerdown", down);
  host.addEventListener("pointermove", move);
  host.addEventListener("pointerup", up);
  host.addEventListener("pointercancel", up);

  let raf = 0;
  let last = 0;
  let time = 0;
  const frame = (now) => {
    raf = requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    if (!reduced) time += dt;
    if (!drag.active) {
      const ease = Math.exp(-dt * 1.6);
      drag.yaw *= ease;
      drag.pitch *= ease;
    }
    onFrame(time, dt, drag);
    renderer.render(scene, camera);
  };
  const io = new IntersectionObserver(([entry]) => {
    cancelAnimationFrame(raf);
    if (entry.isIntersecting) {
      last = performance.now();
      raf = requestAnimationFrame(frame);
    }
  });

  return {
    scene,
    camera,
    renderer,
    reduced,
    start() {
      resize();
      io.observe(host);
    },
    dispose() {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      host.removeEventListener("pointerdown", down);
      host.removeEventListener("pointermove", move);
      host.removeEventListener("pointerup", up);
      host.removeEventListener("pointercancel", up);
      scene.traverse((o) => {
        o.geometry?.dispose();
        o.material?.dispose();
      });
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    }
  };
}
