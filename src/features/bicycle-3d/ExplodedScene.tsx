import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import { MathUtils, Mesh, MeshStandardMaterial, type Group, type Object3D } from 'three';
import { bicycleParts } from '../../data/bicycle-parts';
import { URL, TARGET } from './BicycleViewer';

type Props = { progress: React.RefObject<number>; selected: string | null; onSelect: (id: string, clientX: number) => void; side: 'left' | 'right' };

function partOf(object: Object3D | null): string | null {
  for (let o = object; o; o = o.parent) {
    const found = bicycleParts.find((p) => p.meshNames.includes(o.name));
    if (found) return found.id;
  }
  return null;
}

export default function ExplodedScene({ progress, selected, onSelect, side }: Props) {
  const { scene } = useGLTF(URL);
  const [hovered, setHovered] = useState<string | null>(null);
  const root = useRef<Group>(null);
  const current = useRef(0);
  const pose = useRef({ scale: 1, y: 0, z: 0, ready: false });
  const { width, height } = useThree((s) => s.size);

  // Salinan sendiri supaya highlight dan posisi tidak mengubah model di beranda.
  const { model, nodes } = useMemo(() => {
    const model = scene.clone(true);
    model.traverse((o) => { if (o instanceof Mesh) o.material = (o.material as MeshStandardMaterial).clone(); });
    const nodes = bicycleParts.flatMap((p) => p.meshNames.map((name) => {
      const node = model.getObjectByName(name)!;
      return { id: p.id, node, base: node.position.clone(), size: node.scale.clone(), offset: p.offset };
    }));
    return { model, nodes };
  }, [scene]);

  useEffect(() => {
    model.traverse((o) => {
      if (!(o instanceof Mesh)) return;
      const material = o.material as MeshStandardMaterial;
      // Tekstur tetap tajam saat dilihat miring.
      if (material.map) material.map.anisotropy = 8;
      const id = partOf(o);
      material.emissive.set('#c6f432');
      material.emissiveMap = null;
      material.emissiveIntensity = id === selected ? 0.45 : id === hovered ? 0.18 : 0;
    });
  }, [model, selected, hovered]);

  useEffect(() => () => { document.body.style.cursor = ''; }, []);

  useFrame((_, delta) => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    current.current = reduced ? progress.current : MathUtils.damp(current.current, progress.current, 5, delta);
    // 0–20% utuh, 20–75% memisah, 75–100% diam untuk eksplorasi
    const t = MathUtils.smoothstep(current.current, 0.15, 0.75);
    for (const { id, node, base, size, offset } of nodes) {
      node.position.set(base.x + offset[0] * t, base.y + offset[1] * t, base.z + offset[2] * t);
      // Komponen di bawah kursor (atau yang dipilih) sedikit membesar.
      const target = id === hovered || id === selected ? 1.12 : 1;
      const k = MathUtils.damp(node.scale.x / size.x, target, 12, delta);
      node.scale.copy(size).multiplyScalar(k);
    }

    const aspect = width / height;
    const visibleH = 0.536 * Math.max(1.7, 1.15 / (0.536 * aspect));
    const visibleW = visibleH * aspect;
    const wide = width >= 1024;
    // Geser dari posisi beranda ke tengah secara bertahap mengikuti scroll.
    const intro = MathUtils.smoothstep(current.current, 0, 0.35);
    let scale = MathUtils.lerp(wide ? 0.8 : 0.95, Math.min(1, visibleW / 2, visibleH / 1.35), intro);
    let shift = wide ? 0 : visibleH * 0.17 * (1 - intro);
    let z = wide ? -visibleW * 0.2 * (1 - intro) : 0;
    // Saat katalog terbuka, sepeda menyingkir agar komponen yang dipilih tidak tertutup.
    if (selected) {
      if (wide) { scale *= 0.72; z = (side === 'right' ? 1 : -1) * visibleW * 0.13; }
      else { scale *= 0.9; shift = visibleH * 0.24; }
    }
    const p = pose.current;
    const ease = (from: number, to: number) => (reduced || !p.ready ? to : MathUtils.damp(from, to, 6, delta));
    p.scale = ease(p.scale, scale); p.y = ease(p.y, TARGET.y * (1 - scale) + shift); p.z = ease(p.z, z); p.ready = true;
    root.current!.scale.setScalar(p.scale);
    root.current!.position.set(0, p.y, p.z);
  });

  const hover = (e: ThreeEvent<PointerEvent>, on: boolean) => {
    e.stopPropagation();
    if (e.pointerType !== 'mouse') return;
    setHovered(on ? partOf(e.object) : null);
    document.body.style.cursor = on ? 'pointer' : '';
  };

  return (
    <group ref={root}>
      <primitive object={model}
        onClick={(e: ThreeEvent<MouseEvent>) => { e.stopPropagation(); const id = partOf(e.object); if (id && e.delta < 6 && current.current > 0.6) onSelect(id, e.nativeEvent.clientX); }}
        onPointerOver={(e: ThreeEvent<PointerEvent>) => hover(e, true)}
        onPointerOut={(e: ThreeEvent<PointerEvent>) => hover(e, false)} />
    </group>
  );
}
