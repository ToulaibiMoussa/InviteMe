// ─────────────────────────────────────────────────────────────────────────────
// Champ de particules thématique (invitation invitée + aperçu).
// Performance mobile (doc officielle three.js + retours communauté vérifiés) :
//   • UN seul InstancedMesh = 1 draw call pour toutes les particules
//     (objectif « moins de 100 draw calls/frame » largement respecté).
//   • pixel ratio plafonné : ≤2 sur desktop, souvent 1–1,5 sur petit écran.
//   • nombre de particules réduit sur mobile / si l'appareil est modeste.
//   • animation en PAUSE quand le_canvas n'est plus à l'écran
//     (IntersectionObserver → frameloop="demand").
//   • préférence « réduire les animations » respectée (rendu statique).
//   • géométrie/matériau créés explicitement → dispose() au démontage.
// ─────────────────────────────────────────────────────────────────────────────
import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(mq.matches);
    const on = (e) => setReduced(e.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  return reduced;
}

export function useIsMobile() {
  const [mobile, setMobile] = useState(() => typeof window !== 'undefined' && window.innerWidth < 768);
  useEffect(() => {
    const on = () => setMobile(window.innerWidth < 768);
    window.addEventListener('resize', on);
    return () => window.removeEventListener('resize', on);
  }, []);
  return mobile;
}

const KIND = {
  confettis: { geo: 'box', colors: ['#e4572e', '#177e70', '#f2c14e', '#ff8fab', '#4ea8de'], fall: true, spin: 1.6, size: 0.09 },
  etoiles: { geo: 'octa', colors: ['#d9a441', '#ffe9b8', '#fff6dd'], fall: false, spin: 0.5, size: 0.07 },
  doux: { geo: 'sphere', colors: ['#ff9e8a', '#7fcdbb', '#ffd166', '#b8a9e8'], fall: false, spin: 0.3, size: 0.11 },
  petales: { geo: 'plane', colors: ['#f3b8c6', '#f9d5dd', '#e98aa5'], fall: true, spin: 1.1, size: 0.12 },
  lueur: { geo: 'sphere', colors: ['#d9a441', '#ffe9b8'], fall: false, spin: 0.2, size: 0.05 },
  lignes: { geo: 'box', colors: ['#8fa382', '#b08a2e', '#5f7052'], fall: false, spin: 0.25, size: 0.08 },
  neige: { geo: 'sphere', colors: ['#ffffff', '#dceeff'], fall: true, spin: 0.6, size: 0.06 },
  braises: { geo: 'sphere', colors: ['#f2a541', '#e4572e', '#ffd166'], fall: false, spin: 0.8, size: 0.05 },
  jouet: { geo: 'tetra', colors: ['#f2c14e', '#ff8a70', '#7fcdbb'], fall: true, spin: 1.0, size: 0.09 },
};

function makeGeometry(kind) {
  switch (kind) {
    case 'box': return new THREE.BoxGeometry(0.16, 0.05, 0.1);
    case 'plane': return new THREE.PlaneGeometry(0.18, 0.12);
    case 'sphere': return new THREE.SphereGeometry(0.07, 8, 8);
    case 'octa': return new THREE.OctahedronGeometry(0.08);
    case 'tetra': return new THREE.TetrahedronGeometry(0.1);
    default: return new THREE.SphereGeometry(0.07, 8, 8);
  }
}

function Field({ motion, renforcé, reduced }) {
  const ref = useRef(null);
  const conf = KIND[motion] || KIND.etoiles;
  const isMobile = useIsMobile();

  const { geometry, material, seeds, count } = useMemo(() => {
    const base = isMobile ? 55 : 120;
    const count = Math.round(base * (renforcé ? 1.5 : 1));
    const geometry = makeGeometry(conf.geo);
    const material = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.9, side: THREE.DoubleSide });
    const seeds = Array.from({ length: count }, (_, i) => ({
      x: (Math.sin(i * 127.1) * 0.5 + Math.sin(i * 311.7) * 0.25) * 12,
      y: ((i * 37) % 100) / 100 * 7 - 3.5,
      z: (Math.cos(i * 269.5) * 0.5) * 4 - 1,
      speed: 0.25 + ((i * 13) % 10) / 18,
      phase: (i * 0.618) % (Math.PI * 2),
      scale: 0.7 + ((i * 7) % 10) / 14,
    }));
    // Couleurs par instance (une seule matière, un seul draw call)
    const colors = conf.colors.map((c) => new THREE.Color(c));
    material.userData.setColor = (mesh) => {
      seeds.forEach((s, i) => mesh.setColorAt(i, colors[i % colors.length]));
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    };
    return { geometry, material, seeds, count };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [motion, renforcé, isMobile]);

  // Libération explicite de la mémoire GPU (three.js ne ramasse pas tout seul
  // les géométries/matériaux créés impérativement).
  useEffect(() => () => { geometry.dispose(); material.dispose(); }, [geometry, material]);

  const dummy = useMemo(() => new THREE.Object3D(), []);

  useEffect(() => {
    if (ref.current) material.userData.setColor(ref.current);
  }, [material, count]);

  useFrame((state, delta) => {
    const mesh = ref.current;
    if (!mesh) return;
    const t = state.clock.elapsedTime;
    const dt = Math.min(delta, 0.05);
    seeds.forEach((s, i) => {
      let y = s.y;
      if (!reduced) {
        if (conf.fall) {
          y = ((s.y - t * s.speed * 0.55 + 3.5) % 7 + 7) % 7 - 3.5;
        } else if (motion === 'braises' || motion === 'lueur') {
          y = ((s.y + t * s.speed * 0.35 + 3.5) % 7 + 7) % 7 - 3.5;
        } else {
          y = s.y + Math.sin(t * 0.7 + s.phase) * 0.18;
        }
      }
      dummy.position.set(
        s.x + (reduced ? 0 : Math.sin(t * 0.5 + s.phase) * 0.25),
        y,
        s.z,
      );
      dummy.rotation.set(
        reduced ? s.phase : t * conf.spin + s.phase,
        reduced ? s.phase * 2 : t * conf.spin * 0.7 + s.phase,
        0,
      );
      const twinkle = !reduced && (motion === 'etoiles' || motion === 'lueur')
        ? 0.75 + Math.sin(t * 2 + s.phase) * 0.35
        : 1;
      dummy.scale.setScalar(s.scale * twinkle);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
    void dt;
  });

  return (
    <instancedMesh
      ref={ref}
      args={[geometry, material, count]}
      frustumCulled={false}
    />
  );
}

/**
 * Canvas décoratif plein cadre, pause automatique hors écran.
 * `renforcé` = décors premium du tarif Complet (plus de particules).
 */
export default function ParticleField({ motion = 'etoiles', renforcé = false, className = '' }) {
  const reduced = usePrefersReducedMotion();
  const isMobile = useIsMobile();
  const wrapRef = useRef(null);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => setVisible(entry.isIntersecting),
      { threshold: 0.02 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const frameloop = reduced || !visible ? 'demand' : 'always';

  return (
    <div ref={wrapRef} className={`pointer-events-none absolute inset-0 ${className}`} aria-hidden="true">
      <Canvas
        dpr={isMobile ? [1, 1.5] : [1, 2]}
        frameloop={frameloop}
        gl={{ antialias: false, alpha: true, powerPreference: 'low-power' }}
        camera={{ position: [0, 0, 8], fov: 50 }}
        onCreated={({ gl }) => gl.setClearColor(0x000000, 0)}
      >
        <Field motion={motion} renforcé={renforcé} reduced={reduced} />
      </Canvas>
    </div>
  );
}
