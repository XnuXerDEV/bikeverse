import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import { Box3, MathUtils, Mesh, MeshStandardMaterial, Vector3, type Group, type Object3D, type PerspectiveCamera } from 'three';
import { bicycleParts } from '../../data/bicycle-parts';
import { URL, TARGET } from './BicycleViewer';
import { bikeLayout } from './layout';
import { landingPhase } from '../landing/sequence';

type Props = {
  progress: React.RefObject<number>;
  selected: string | null;
  onSelect: (id: string, clientX: number) => void;
  side: 'left' | 'right';
  scrollCards: boolean;
};

function partOf(object: Object3D | null): string | null {
  for (let o = object; o; o = o.parent) {
    const found = bicycleParts.find((p) => p.meshNames.includes(o.name));
    if (found) return found.id;
  }
  return null;
}

export default function ExplodedScene({ progress, selected, onSelect, side, scrollCards }: Props) {
  const { scene } = useGLTF(URL);
  const [hovered, setHovered] = useState<string | null>(null);
  const root = useRef<Group>(null);
  const current = useRef(0);
  const pose = useRef({ scale: 1, offsetX: 0, offsetY: 0, ready: false });
  const lastView = useRef({ dx: 0, dy: 0, width: 0, height: 0 });
  const { width, height } = useThree((s) => s.size);
  const camera = useThree((s) => s.camera) as PerspectiveCamera;

  // Salinan sendiri supaya highlight dan posisi tidak mengubah model di beranda.
  const { model, nodes, center } = useMemo(() => {
    const model = scene.clone(true);
    model.traverse((o) => { if (o instanceof Mesh) o.material = (o.material as MeshStandardMaterial).clone(); });
    // Titik tengah kotak pembatas model menjadi poros rotasi, bukan titik asal GLB.
    const center = new Box3().setFromObject(model).getCenter(new Vector3());
    const nodes = bicycleParts.flatMap((p) => p.meshNames.map((name) => {
      const node = model.getObjectByName(name)!;
      return { id: p.id, node, base: node.position.clone(), size: node.scale.clone(), offset: p.offset };
    }));
    return { model, nodes, center };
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
    const phase = landingPhase(current.current, scrollCards);
    // 0..1: terurai penuh saat jeda eksplorasi, menyatu lagi saat transisi ke marketplace.
    const t = phase.explode;
    for (const { id, node, base, size, offset } of nodes) {
      node.position.set(base.x + offset[0] * t, base.y + offset[1] * t, base.z + offset[2] * t);
      // Komponen di bawah kursor (atau yang dipilih) sedikit membesar.
      const target = id === hovered || id === selected ? 1.12 : 1;
      const k = reduced ? target : MathUtils.damp(node.scale.x / size.x, target, 12, delta);
      node.scale.copy(size).multiplyScalar(k);
    }

    const aspect = width / height;
    const visibleH = 0.536 * Math.max(1.7, 1.15 / (0.536 * aspect));
    const visibleW = visibleH * aspect;
    const wide = width >= 1024;
    const intro = phase.intro;
    const baseScale = MathUtils.lerp(wide ? 0.8 : 0.95, Math.min(1, visibleW / 2, visibleH / 1.35), intro);
    // Penempatan sepeda di layar memakai view offset kamera (bukan menggeser posisinya),
    // supaya poros orbit tetap tepat di tengah sepeda saat diputar.
    const focusSide = phase.exploring && selected ? side : null;
    const exit = reduced ? (phase.exit >= 1 ? 1 : 0) : phase.exit;
    const { scale, offsetX, offsetY } = bikeLayout(baseScale, wide, intro, focusSide, exit);
    const p = pose.current;
    const ease = (from: number, to: number) => (reduced || !p.ready ? to : MathUtils.damp(from, to, 6, delta));
    p.scale = ease(p.scale, scale);
    p.offsetX = ease(p.offsetX, offsetX);
    p.offsetY = ease(p.offsetY, offsetY);
    p.ready = true;
    root.current!.scale.setScalar(p.scale);

    const dx = -p.offsetX * width;
    const dy = -p.offsetY * height;
    const view = lastView.current;
    if (view.dx !== dx || view.dy !== dy || view.width !== width || view.height !== height) {
      if (dx !== 0 || dy !== 0) camera.setViewOffset(width, height, dx, dy, width, height);
      else camera.clearViewOffset();
      lastView.current = { dx, dy, width, height };
    }
  });

  const hover = (e: ThreeEvent<PointerEvent>, on: boolean) => {
    e.stopPropagation();
    if (e.pointerType !== 'mouse') return;
    setHovered(on ? partOf(e.object) : null);
    document.body.style.cursor = on ? 'pointer' : '';
  };

  return (
    <group ref={root}>
      {/* Model dipusatkan ke TARGET supaya poros rotasi (target OrbitControls) tepat di tengah sepeda. */}
      <group position={[TARGET.x - center.x, TARGET.y - center.y, TARGET.z - center.z]}>
        <primitive object={model}
          onClick={(e: ThreeEvent<MouseEvent>) => {
            e.stopPropagation();
            const id = partOf(e.object);
            if (id && e.delta < 6 && landingPhase(current.current, scrollCards).exploring) onSelect(id, e.nativeEvent.clientX);
          }}
          onPointerOver={(e: ThreeEvent<PointerEvent>) => hover(e, true)}
          onPointerOut={(e: ThreeEvent<PointerEvent>) => hover(e, false)} />
      </group>
    </group>
  );
}
