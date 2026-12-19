"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { LogoMark } from "@/components/brand/logo";
import { cn } from "@/lib/cn";

const DURATION = 3000;

function labelTexture(title: string, subtitle: string): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.clearRect(0, 0, 512, 256);
    ctx.fillStyle = "#FBF6E9";
    ctx.textAlign = "center";
    ctx.font = "700 108px sans-serif";
    ctx.fillText(title, 256, 126);
    ctx.fillStyle = "#D8F25E";
    ctx.font = "500 30px monospace";
    ctx.fillText(subtitle, 256, 180);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

export function Intro3D({ onDone }: { onDone: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [failed, setFailed] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const finished = useRef(false);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      const timer = window.setTimeout(() => {
        if (!finished.current) {
          finished.current = true;
          onDone();
        }
      }, 700);
      return () => window.clearTimeout(timer);
    }
    const canvas = canvasRef.current;
    if (!canvas) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: window.innerWidth > 768, alpha: true, powerPreference: "high-performance" });
    } catch {
      setFailed(true);
      const timer = window.setTimeout(() => onDone(), 1600);
      return () => window.clearTimeout(timer);
    }

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x0b3d2e, 0.045);
    const camera = new THREE.PerspectiveCamera(35, window.innerWidth / window.innerHeight, 0.1, 100);
    camera.position.set(0, 1.7, 11);

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    const disposables: Array<THREE.BufferGeometry | THREE.Material | THREE.Texture> = [];
    const group = new THREE.Group();
    group.position.y = 0.8;
    scene.add(group);

    const key = new THREE.DirectionalLight(0xfbf6e9, 2.4);
    key.position.set(4, 8, 6);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0xd8f25e, 1.6);
    rim.position.set(-6, 2, -4);
    scene.add(rim);
    scene.add(new THREE.AmbientLight(0x0b3d2e, 1.1));

    const slabGeometry = new THREE.BoxGeometry(4.4, 0.7, 2.8);
    disposables.push(slabGeometry);
    const slabs: Array<{ mesh: THREE.Mesh; from: THREE.Vector3; to: THREE.Vector3; rot: number }> = [];
    const specs = [
      { color: 0x2f7d5a, title: "PK", sub: "20 SOAL · 20 MENIT", pos: new THREE.Vector3(-1.1, -1.25, 0), from: new THREE.Vector3(-11, -1.25, 2) },
      { color: 0xd8f25e, title: "PM", sub: "42,5 MENIT", pos: new THREE.Vector3(0, -0.25, 0), from: new THREE.Vector3(0, 9, -2) },
      { color: 0xf5b942, title: "PU", sub: "30 SOAL · 30 MENIT", pos: new THREE.Vector3(1.1, 0.75, 0), from: new THREE.Vector3(11, 0.75, 2) },
    ] as const;

    for (const spec of specs) {
      const material = new THREE.MeshStandardMaterial({ color: spec.color, roughness: 0.42, metalness: 0.06 });
      disposables.push(material);
      const mesh = new THREE.Mesh(slabGeometry, material);
      mesh.position.copy(spec.from);
      mesh.rotation.z = spec.from.x > 0 ? -0.5 : spec.from.x < 0 ? 0.5 : 0;
      scene.add(mesh);
      group.add(mesh);
      const texture = labelTexture(spec.title, spec.sub);
      disposables.push(texture);
      const spriteMaterial = new THREE.SpriteMaterial({ map: texture, transparent: true, depthWrite: false });
      disposables.push(spriteMaterial);
      const sprite = new THREE.Sprite(spriteMaterial);
      sprite.scale.set(1.35, 0.67, 1);
      sprite.position.set(0, 0, 1.44);
      mesh.add(sprite);
      slabs.push({ mesh, from: spec.from.clone(), to: spec.pos.clone(), rot: mesh.rotation.z });
    }

    const ringGeometry = new THREE.TorusGeometry(2.9, 0.04, 8, 120);
    const ringMaterial = new THREE.MeshBasicMaterial({ color: 0xd8f25e, transparent: true, opacity: 0.85 });
    disposables.push(ringGeometry, ringMaterial);
    const ring = new THREE.Mesh(ringGeometry, ringMaterial);
    ring.rotation.x = Math.PI / 2.4;
    ring.position.y = -0.1;
    ring.scale.setScalar(0.01);
    group.add(ring);

    const sprout = new THREE.Group();
    const stemGeometry = new THREE.CylinderGeometry(0.06, 0.08, 0.7, 8);
    const stemMaterial = new THREE.MeshStandardMaterial({ color: 0x5f8f3a, roughness: 0.6 });
    const leafGeometry = new THREE.SphereGeometry(0.22, 12, 8);
    const leafMaterial = new THREE.MeshStandardMaterial({ color: 0xd8f25e, roughness: 0.5 });
    disposables.push(stemGeometry, stemMaterial, leafGeometry, leafMaterial);
    const stem = new THREE.Mesh(stemGeometry, stemMaterial);
    const leafLeft = new THREE.Mesh(leafGeometry, leafMaterial);
    leafLeft.scale.set(1.5, 0.35, 0.8);
    leafLeft.position.set(-0.24, 0.34, 0);
    leafLeft.rotation.z = 0.5;
    const leafRight = new THREE.Mesh(leafGeometry, leafMaterial);
    leafRight.scale.set(1.5, 0.35, 0.8);
    leafRight.position.set(0.24, 0.38, 0);
    leafRight.rotation.z = -0.5;
    sprout.add(stem, leafLeft, leafRight);
    sprout.position.set(1.55, 1.35, 0.9);
    sprout.scale.setScalar(0.85);
    sprout.visible = false;
    group.add(sprout);

    const count = window.innerWidth < 700 ? 120 : 220;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i += 1) {
      const radius = 4.5 + Math.random() * 5;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = radius * Math.cos(phi) * 0.6;
      positions[i * 3 + 2] = radius * Math.sin(phi) * Math.sin(theta);
    }
    const particleGeometry = new THREE.BufferGeometry();
    particleGeometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const particleMaterial = new THREE.PointsMaterial({ color: 0xd8f25e, size: 0.055, transparent: true, opacity: 0 });
    disposables.push(particleGeometry, particleMaterial);
    const particles = new THREE.Points(particleGeometry, particleMaterial);
    scene.add(particles);

    const pointer = { x: 0, y: 0 };
    const onPointer = (event: PointerEvent) => {
      pointer.x = (event.clientX / window.innerWidth) * 2 - 1;
      pointer.y = (event.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onPointer, { passive: true });

    const onResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight, false);
    };
    window.addEventListener("resize", onResize);
    const onLost = (event: Event) => {
      event.preventDefault();
      setFailed(true);
    };
    canvas.addEventListener("webglcontextlost", onLost);

    const start = performance.now();
    let frame = 0;
    let doneTimer = 0;
    const ease = (value: number) => {
      const t = Math.min(1, Math.max(0, value));
      return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    };

    const tick = () => {
      const elapsed = performance.now() - start;
      const progress = Math.min(1, elapsed / DURATION);

      for (const slab of slabs) {
        const local = ease(progress / 0.55);
        slab.mesh.position.lerpVectors(slab.from, slab.to, local);
        slab.mesh.rotation.z = slab.rot * (1 - local);
      }
      ring.scale.setScalar(ease(progress / 0.45));
      ring.rotation.z = elapsed * 0.00016;
      particleMaterial.opacity = Math.min(0.9, progress / 0.5);
      particles.rotation.y = elapsed * 0.000025;
      group.rotation.y = Math.sin(elapsed * 0.0004) * 0.08 + pointer.x * 0.06;
      camera.position.x += (pointer.x * 0.45 - camera.position.x) * 0.04;
      camera.position.y += (1.7 + pointer.y * -0.25 - camera.position.y) * 0.04;
      camera.position.z = 11 - 1.5 * ease(progress / 0.8);
      camera.lookAt(0, 0.85, 0);
      sprout.visible = progress > 0.5;
      if (sprout.visible) {
        sprout.rotation.y = elapsed * 0.001;
        sprout.position.y = 1.35 + Math.sin(elapsed * 0.002) * 0.05;
      }

      renderer.render(scene, camera);
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);

    doneTimer = window.setTimeout(() => finish(), DURATION - 200);

    function finish() {
      if (finished.current) return;
      finished.current = true;
      setLeaving(true);
      window.setTimeout(onDone, 420);
    }

    function skip() {
      if (finished.current) return;
      finished.current = true;
      setLeaving(true);
      window.setTimeout(onDone, 220);
    }

    const skipButton = document.getElementById("intro-skip");
    skipButton?.addEventListener("click", skip);
    const overlay = skipButton?.parentElement;
    overlay?.addEventListener("click", skip);

    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(doneTimer);
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("resize", onResize);
      canvas.removeEventListener("webglcontextlost", onLost);
      skipButton?.removeEventListener("click", skip);
      overlay?.removeEventListener("click", skip);
      for (const item of disposables) item.dispose();
      renderer.dispose();
      scene.clear();
    };
    // The intro runs once per mount; onDone identity is stable for the overlay lifetime.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      className={cn(
        "fixed inset-0 z-[90] overflow-hidden bg-[#0B3D2E] text-paper transition-opacity duration-500",
        leaving ? "pointer-events-none opacity-0" : "opacity-100",
      )}
      role="dialog"
      aria-modal="true"
      aria-label="Intro Les SIAP"
    >
      <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(circle_at_50%_30%,#1E6A4C_0%,#0B3D2E_55%,#071F18_100%)]" />
      <div aria-hidden="true" className="grid-paper absolute inset-0 opacity-[0.06]" />

      {failed ? (
        <div className="relative flex h-full flex-col items-center justify-center gap-6 px-6 text-center">
          <LogoMark size={84} />
          <p className="font-display text-4xl font-bold">LES SIAP</p>
          <p className="max-w-sm text-sm text-paper/70">Grafik 3D tidak tersedia di perangkat ini. Langsung lanjut ke halaman utama.</p>
        </div>
      ) : (
        <canvas ref={canvasRef} className="absolute inset-0 size-full" aria-hidden="true" />
      )}

      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-col items-center gap-4 p-6 sm:p-10">
        <div className="overflow-hidden">
          <p className="animate-fade-up font-display text-[clamp(2rem,6vw,4.4rem)] font-bold leading-none tracking-[-0.06em]">
            LES SIAP
          </p>
        </div>
        <p className="animate-fade-up text-center font-mono text-[0.62rem] tracking-[0.28em] text-lime uppercase" style={{ animationDelay: "160ms" }}>
          Belajar yang nyantol
        </p>
        <div className="mt-2 h-0.5 w-40 overflow-hidden rounded-full bg-paper/15">
          <div className="h-full w-full origin-left animate-[grow_2.9s_linear_forwards] bg-lime" />
        </div>
      </div>

      <button
        id="intro-skip"
        type="button"
        className="absolute right-5 top-5 z-10 inline-flex min-h-10 items-center rounded-full border border-paper/25 bg-paper/10 px-4 text-[0.76rem] font-semibold text-paper backdrop-blur hover:bg-paper/20"
      >
        Lewati intro
      </button>

      <style>{`@keyframes grow { from { transform: scaleX(0); } to { transform: scaleX(1); } }`}</style>
    </div>
  );
}
