// ─────────────────────────────────────────────────────────────────────────────
// Hero 3D : une invitation qui s'ouvre (React Three Fiber / three.js).
// Performance (vérifié doc three.js + guides communauté) :
//   • textures limitées à 1024 px (≤ 2048 px recommandés), générées en CanvasTexture
//   • confettis en UN InstancedMesh (1 draw call), aucun post-traitement
//   • dpr plafonné (1–1,5 mobile, 1–2 desktop), antialias léger
//   • pause quand le canvas sort de l'écran (IntersectionObserver)
//   • « réduire les animations » → carte ouverte, fixe
//   • dispose() des textures/géométries/matériaux au démontage
// ─────────────────────────────────────────────────────────────────────────────
import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { usePrefersReducedMotion, useIsMobile } from './ParticleField.jsx';

const W = 3.4; // largeur d'une page
const H = 2.3; // hauteur

function loadImage(src) {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function drawCover(ctx, bg) {
  const cw = 860, ch = 580;
  ctx.canvas.width = cw; ctx.canvas.height = ch;
  if (bg) {
    // image de couverture plein cadre
    const s = Math.max(cw / bg.width, ch / bg.height);
    ctx.drawImage(bg, (cw - bg.width * s) / 2, (ch - bg.height * s) / 2, bg.width * s, bg.height * s);
  } else {
    ctx.fillStyle = '#ffd9a8'; ctx.fillRect(0, 0, cw, ch);
  }
  ctx.fillStyle = 'rgba(35,32,28,0.55)';
  ctx.fillRect(0, ch * 0.58, cw, ch * 0.42);
  ctx.fillStyle = '#fff7e8';
  ctx.font = '700 84px Fraunces, Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('Une invitation', cw / 2, ch * 0.74);
  ctx.font = '400 40px "Bricolage Grotesque", sans-serif';
  ctx.fillStyle = '#ffd9a8';
  ctx.fillText('pour Awa — 30 ans !', cw / 2, ch * 0.85);
}

function drawInner(ctx, photo) {
  const cw = 860, ch = 580;
  ctx.canvas.width = cw; ctx.canvas.height = ch;
  ctx.fillStyle = '#fffaf0'; ctx.fillRect(0, 0, cw, ch);
  ctx.strokeStyle = '#c9a227'; ctx.lineWidth = 6;
  ctx.strokeRect(22, 22, cw - 44, ch - 44);
  ctx.strokeStyle = '#e4572e'; ctx.lineWidth = 2;
  ctx.strokeRect(38, 38, cw - 76, ch - 76);

  // Photo de la personne fêtée en médaillon
  const cx = cw / 2, cy = 185, r = 105;
  ctx.save();
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.clip();
  if (photo) {
    const s = Math.max((r * 2) / photo.width, (r * 2) / photo.height);
    ctx.drawImage(photo, cx - (photo.width * s) / 2, cy - (photo.height * s) / 2, photo.width * s, photo.height * s);
  } else {
    ctx.fillStyle = '#ffd9a8'; ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  }
  ctx.restore();
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.strokeStyle = '#c9a227'; ctx.lineWidth = 5; ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#23201c';
  ctx.font = 'italic 700 66px Fraunces, Georgia, serif';
  ctx.fillText('Awa Diop a 30 ans !', cx, 375);
  ctx.font = '400 34px "Bricolage Grotesque", sans-serif';
  ctx.fillStyle = '#57503f';
  ctx.fillText('Samedi 20h — Dakar, Almadies', cx, 425);

  // Bouton WhatsApp dessiné sur la page
  const bw = 380, bh = 64, bx = cx - bw / 2, by = 455;
  ctx.fillStyle = '#177e70';
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(bx, by, bw, bh, 32);
  else ctx.rect(bx, by, bw, bh);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 32px "Bricolage Grotesque", sans-serif';
  ctx.fillText('Confirmer sur WhatsApp', cx, by + 43);
}

function Confetti({ count }) {
  const ref = useRef(null);
  const { geometry, material, seeds } = useMemo(() => {
    const geometry = new THREE.BoxGeometry(0.09, 0.03, 0.06);
    const material = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.95 });
    const colors = ['#e4572e', '#177e70', '#f2c14e', '#ff8fab', '#4ea8de'].map((c) => new THREE.Color(c));
    const seeds = Array.from({ length: count }, (_, i) => ({
      x: (Math.sin(i * 91.7) * 0.5 + Math.cos(i * 33.3) * 0.3) * 8,
      y: ((i * 53) % 100) / 100 * 5 - 2.5,
      z: -1 + (i % 5) * 0.35,
      phase: (i * 0.37) % (Math.PI * 2),
      speed: 0.35 + ((i * 11) % 10) / 22,
    }));
    material.userData.colors = colors;
    return { geometry, material, seeds };
  }, [count]);

  useEffect(() => {
    if (ref.current) {
      const colors = material.userData.colors;
      seeds.forEach((_, i) => ref.current.setColorAt(i, colors[i % colors.length]));
      if (ref.current.instanceColor) ref.current.instanceColor.needsUpdate = true;
    }
    return () => { geometry.dispose(); material.dispose(); };
  }, [geometry, material, seeds]);

  const dummy = useMemo(() => new THREE.Object3D(), []);
  useFrame((state) => {
    const mesh = ref.current;
    if (!mesh) return;
    const t = state.clock.elapsedTime;
    seeds.forEach((s, i) => {
      dummy.position.set(
        s.x + Math.sin(t * 0.6 + s.phase) * 0.2,
        (((s.y - t * s.speed * 0.4 + 2.5) % 5) + 5) % 5 - 2.5,
        s.z,
      );
      dummy.rotation.set(t * 1.4 + s.phase, t + s.phase * 2, s.phase);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  });

  return <instancedMesh ref={ref} args={[geometry, material, count]} frustumCulled={false} />;
}

function OpeningInvitation({ reduced }) {
  const coverRef = useRef(null);
  const groupRef = useRef(null);
  const [tex, setTex] = useState(null);

  useEffect(() => {
    let alive = true;
    let coverTex, innerTex;
    (async () => {
      const [bg, photo] = await Promise.all([
        loadImage('/themes/anniversaire-solaire.jpg'),
        loadImage('/themes/anniversaire-enfant.jpg'),
      ]);
      if (!alive) return;
      const c1 = document.createElement('canvas');
      const c2 = document.createElement('canvas');
      drawCover(c1.getContext('2d'), bg);
      drawInner(c2.getContext('2d'), photo);
      coverTex = new THREE.CanvasTexture(c1);
      innerTex = new THREE.CanvasTexture(c2);
      coverTex.colorSpace = THREE.SRGBColorSpace;
      innerTex.colorSpace = THREE.SRGBColorSpace;
      coverTex.anisotropy = 4; innerTex.anisotropy = 4;
      setTex({ cover: coverTex, inner: innerTex });
    })();
    return () => {
      alive = false;
      coverTex?.dispose(); innerTex?.dispose();
    };
  }, []);

  useFrame((state) => {
    const cover = coverRef.current;
    const group = groupRef.current;
    if (!cover || !group) return;
    if (reduced) {
      cover.rotation.y = -Math.PI * 0.92;
      group.rotation.y = 0.18;
      return;
    }
    const t = state.clock.elapsedTime;
    // Cycle doux : s'ouvre, se montre, se referme lentement (8 s)
    const cycle = (t % 9) / 9;
    const ease = cycle < 0.35
      ? cycle / 0.35
      : cycle < 0.75 ? 1 : 1 - (cycle - 0.75) / 0.25;
    const k = ease * ease * (3 - 2 * ease); // smoothstep
    cover.rotation.y = -Math.PI * 0.92 * k - 0.02;
    group.rotation.y = 0.22 + Math.sin(t * 0.35) * 0.07;
    group.position.y = Math.sin(t * 0.8) * 0.06;
  });

  if (!tex) return null;

  const page = { side: THREE.DoubleSide };
  return (
    <group ref={groupRef} rotation={[0.06, 0.22, 0]}>
      {/* page intérieure (droite, fixe) */}
      <mesh position={[W / 2, 0, 0]}>
        <planeGeometry args={[W, H]} />
        <meshBasicMaterial map={tex.inner} {...page} />
      </mesh>
      {/* dos de la page intérieure visible quand la couverture est ouverte */}
      <mesh position={[-W / 2, 0, -0.02]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[W, H]} />
        <meshBasicMaterial color="#f3e7cf" {...page} />
      </mesh>
      {/* couverture, charnière au centre */}
      <group ref={coverRef} position={[0, 0, 0.03]}>
        <mesh position={[W / 2, 0, 0]}>
          <planeGeometry args={[W, H]} />
          <meshBasicMaterial map={tex.cover} {...page} />
        </mesh>
      </group>
    </group>
  );
}

export default function OpeningCardCanvas({ className = '' }) {
  const reduced = usePrefersReducedMotion();
  const isMobile = useIsMobile();
  const wrapRef = useRef(null);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.05 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={wrapRef} className={className} aria-hidden="true">
      <Canvas
        dpr={isMobile ? [1, 1.5] : [1, 2]}
        frameloop={reduced || !visible ? 'demand' : 'always'}
        gl={{ antialias: true, alpha: true, powerPreference: 'low-power' }}
        camera={{ position: [0, 0.4, 6.2], fov: 42 }}
        onCreated={({ gl }) => gl.setClearColor(0x000000, 0)}
      >
        <ambientLight intensity={1.1} />
        <directionalLight position={[4, 6, 6]} intensity={1.2} />
        <OpeningInvitation reduced={reduced} />
        {!reduced && <Confetti count={isMobile ? 40 : 90} />}
      </Canvas>
    </div>
  );
}
