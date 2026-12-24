import { Suspense, useEffect, useRef, type ComponentProps } from 'react';
import { PMREMGenerator } from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { Canvas, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import ExplodedScene from './ExplodedScene';
import { Fallback, Fit, Guard, Loading, TARGET, hasWebGL, type Controls } from './BicycleViewer';

/** Pantulan studio buatan sendiri, tanpa mengunduh berkas HDR. */
function Studio() {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  useEffect(() => {
    const generator = new PMREMGenerator(gl);
    const target = generator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = target.texture;
    return () => { scene.environment = null; target.dispose(); generator.dispose(); };
  }, [gl, scene]);
  return null;
}

export default function ExploreCanvas(props: ComponentProps<typeof ExplodedScene>) {
  const controls = useRef<Controls>(null);
  if (!hasWebGL()) return <Fallback />;
  const zoom = (factor: number) => {
    const o = controls.current;
    if (!o) return;
    const offset = o.object.position.clone().sub(o.target);
    offset.setLength(Math.min(5, Math.max(0.9, offset.length() * factor)));
    o.object.position.copy(o.target).add(offset);
    o.update();
  };
  return (
    <Guard>
      <Canvas dpr={[1, 2]} camera={{ fov: 30 }} aria-label="Exploded view road bike" fallback={<Fallback />}>
        <Studio />
        <hemisphereLight args={['#ffffff', '#38404c', 0.8]} />
        <directionalLight position={[3, 3, 2]} intensity={2.5} />
        <directionalLight position={[-3, 2, -2]} intensity={1.5} />
        <Suspense fallback={null}><ExplodedScene {...props} /></Suspense>
        <OrbitControls ref={controls} target={TARGET} enableZoom={false} enablePan={false} maxPolarAngle={Math.PI / 1.9} />
        <Fit controls={controls} />
      </Canvas>
      <Loading />
      <div className="absolute right-4 bottom-4 flex gap-2">
        <button className="btn-ghost bg-panel text-xl" aria-label="Perkecil" onClick={() => zoom(1.2)}>−</button>
        <button className="btn-ghost bg-panel text-xl" aria-label="Perbesar" onClick={() => zoom(1 / 1.2)}>+</button>
      </div>
    </Guard>
  );
}
