import { Component, useEffect, type ReactNode } from 'react';
import { useThree } from '@react-three/fiber';
import { OrbitControls, useProgress } from '@react-three/drei';
import { Vector3, type PerspectiveCamera } from 'three';

export const URL = '/models/bicycle.glb';
export const TARGET = new Vector3(0, 0.34, 0);
export type Controls = React.ComponentRef<typeof OrbitControls>;

/** Jarak kamera awal disesuaikan agar sepeda muat di layar sempit. */
export function Fit({ controls }: { controls: React.RefObject<Controls | null> }) {
  const camera = useThree((s) => s.camera) as PerspectiveCamera;
  const { width, height } = useThree((s) => s.size);
  useEffect(() => {
    const d = Math.max(1.7, 1.15 / (0.536 * (width / height)));
    camera.position.set(d * 0.97, TARGET.y + d * 0.12, d * 0.2);
    controls.current?.update();
  }, [camera, width, height, controls]);
  return null;
}

export function Loading() {
  const { active } = useProgress();
  return active ? <p role="status" className="pointer-events-none absolute inset-0 grid place-items-center text-mute">Memuat model 3D…</p> : null;
}

export function Fallback() {
  return (
    <div className="grid h-full place-content-center gap-3 p-6 text-center">
      <img src="/images/bicycle-fallback.png" alt="Road bike aero karbon tampak samping" className="mx-auto max-h-80" />
      <p className="text-mute">Tampilan 3D tidak tersedia di perangkat ini. Coba muat ulang atau gunakan browser lain.</p>
    </div>
  );
}

export class Guard extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? <Fallback /> : this.props.children; }
}

export const hasWebGL = () => !!document.createElement('canvas').getContext('webgl2');

