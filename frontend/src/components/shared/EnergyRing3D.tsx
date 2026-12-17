import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

export const EnergyRing3D: React.FC<{ watts: number; isPaused: boolean }> = ({ watts, isPaused }) => {
  const boxRef = useRef<HTMLDivElement | null>(null);
  const wattsRef = useRef(watts);
  const pausedRef = useRef(isPaused);
  wattsRef.current = watts;
  pausedRef.current = isPaused;

  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const w = el.clientWidth || 320;
    const h = 140;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, w / h, 0.1, 100);
    camera.position.z = 4.8;
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(w, h);
    el.innerHTML = '';
    el.appendChild(renderer.domElement);

    scene.add(new THREE.AmbientLight(0xffffff, 1.0));
    const light = new THREE.PointLight(0x2563eb, 3, 20);
    light.position.set(2, 2, 4);
    scene.add(light);

    const outer = new THREE.Mesh(new THREE.TorusGeometry(1.45, 0.11, 16, 48), new THREE.MeshStandardMaterial({ color: 0x2563eb, emissive: 0x1d4ed8, emissiveIntensity: 0.25 }));
    const inner = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.06, 12, 36), new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.2 }));
    const crank = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.0, 0.14), new THREE.MeshStandardMaterial({ color: 0x1e293b }));
    scene.add(outer, inner, crank);

    let id = 0;
    const tick = () => {
      id = requestAnimationFrame(tick);
      if (!pausedRef.current) {
        const s = wattsRef.current > 0 ? 0.025 + (wattsRef.current / 250) * 0.07 : 0.004;
        crank.rotation.z -= s;
        outer.rotation.y += 0.012;
        inner.rotation.x += 0.015;
      }
      renderer.render(scene, camera);
    };
    tick();
    return () => { cancelAnimationFrame(id); renderer.dispose(); };
  }, []);

  return <div ref={boxRef} className="h-[140px] w-full" />;
};
