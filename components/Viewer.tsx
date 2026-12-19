"use client";

import { useEffect, useRef, useState } from "react";
import type { Slug } from "@/lib/content";

// The watch in live 3D: drag or use the arrow keys to turn it. Hands follow the visitor's clock.
export function Viewer({ slug, label, hint }: { slug: Slug; label: string; hint: string }) {
  const box = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let dead = false, cleanup = () => {};
    const el = box.current!;
    (async () => {
      const THREE = await import("three");
      const { buildWatch, studioLight } = await import("@/studio/watch.js");
      const { KEY_LIGHT } = await import("@/studio/shots.js");
      if (dead) return;
      let renderer: InstanceType<typeof THREE.WebGLRenderer>;
      try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" }); } catch { return; } // The still stays in place
      const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = slug === "dabaran" ? 0.95 : 1.1;
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.autoUpdate = false;
      const scene = new THREE.Scene(), pm = new THREE.PMREMGenerator(renderer), light = studioLight(KEY_LIGHT[slug]);
      scene.environment = pm.fromEquirectangular(light).texture;
      const key = new THREE.DirectionalLight("#fff4e6", 1.6);
      key.position.set(-45, 72, 80); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0006; key.shadow.normalBias = 0.04; key.shadow.radius = 4;
      Object.assign(key.shadow.camera, { left: -34, right: 34, top: 34, bottom: -34, near: 20, far: 220 });
      const watch = buildWatch(slug), rig = new THREE.Group();
      rig.add(watch); scene.add(rig, key);
      const camera = new THREE.PerspectiveCamera(35, 1, 10, 400), home = { x: -0.07, y: 0.25 };
      camera.position.set(0, 0, 106);
      watch.position.z = 6;

      const size = () => {
        const { width, height } = el.getBoundingClientRect();
        if (!width || !height) return;
        renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
        renderer.setSize(width, height, false);
        camera.aspect = width / height; camera.position.z = 106 * Math.max(1, 0.86 / camera.aspect); camera.updateProjectionMatrix();
      };
      size();
      const ro = new ResizeObserver(size); ro.observe(el);

      const rot = { ...home }, aim = { ...home };
      let held = false, px = 0, py = 0, touched = calm;
      const down = (e: PointerEvent) => { held = touched = true; px = e.clientX; py = e.clientY; el.setPointerCapture(e.pointerId); };
      const move = (e: PointerEvent) => {
        if (!held) return;
        aim.y += (e.clientX - px) * 0.009; aim.x = Math.max(-1.1, Math.min(1.1, aim.x + (e.clientY - py) * 0.007));
        px = e.clientX; py = e.clientY;
      };
      const up = () => { held = false; };
      const keys = (e: KeyboardEvent) => {
        const d = { ArrowLeft: [0, -0.25], ArrowRight: [0, 0.25], ArrowUp: [-0.2, 0], ArrowDown: [0.2, 0] }[e.key];
        if (!d) return;
        e.preventDefault(); touched = true; aim.x = Math.max(-1.1, Math.min(1.1, aim.x + d[0])); aim.y += d[1];
      };
      el.addEventListener("pointerdown", down); el.addEventListener("pointermove", move);
      el.addEventListener("pointerup", up); el.addEventListener("pointercancel", up); el.addEventListener("keydown", keys);

      let raf = 0, seen = true, shadowAt = -1;
      const t0 = performance.now();
      const tick = () => {
        raf = requestAnimationFrame(tick);
        if (!seen || document.hidden) return;
        const t = (performance.now() - t0) / 1000, d = new Date();
        if (!touched) { aim.y = home.y + Math.sin(t * 0.45) * 0.32; aim.x = home.x + Math.sin(t * 0.3) * 0.07; }
        rot.x += (aim.x - rot.x) * 0.08; rot.y += (aim.y - rot.y) * 0.08;
        rig.rotation.set(rot.x, rot.y, 0);
        // A sweeping seconds hand: eight beats a second, as a mechanical movement does
        watch.userData.setTime(d.getHours(), d.getMinutes(), d.getSeconds() + Math.floor(d.getMilliseconds() / 125) / 8);
        if (!calm) watch.userData.run(t);
        if (t - shadowAt > 0.06) { shadowAt = t; renderer.shadowMap.needsUpdate = true; }
        renderer.render(scene, camera);
      };
      const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; }); io.observe(el);
      await renderer.compileAsync(scene, camera);
      if (dead) { renderer.dispose(); ro.disconnect(); io.disconnect(); return; }
      renderer.domElement.setAttribute("aria-hidden", "true");
      el.append(renderer.domElement);
      tick(); setReady(true);

      cleanup = () => {
        cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
        el.removeEventListener("pointerdown", down); el.removeEventListener("pointermove", move); el.removeEventListener("pointerup", up); el.removeEventListener("pointercancel", up); el.removeEventListener("keydown", keys);
        scene.traverse((o) => { const m = o as InstanceType<typeof THREE.Mesh>; m.geometry?.dispose(); if (m.material) (Array.isArray(m.material) ? m.material : [m.material]).forEach((x) => x.dispose()); });
        light.dispose(); pm.dispose(); renderer.dispose(); renderer.domElement.remove();
      };
    })();
    return () => { dead = true; cleanup(); };
  }, [slug]);

  return (
    <div className="viewer" data-ready={ready || undefined}>
      <div className="viewer-stage" ref={box} tabIndex={0} role="img" aria-label={`${label}. ${hint}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`/art/watch-${slug}.webp`} alt="" fetchPriority="high" draggable={false} />
      </div>
      <p className="viewer-hint">{hint}</p>
    </div>
  );
}
