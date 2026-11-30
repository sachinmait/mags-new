import { Canvas, useFrame } from '@react-three/fiber';
import { Float, Sparkles } from '@react-three/drei';
import { Bloom, EffectComposer } from '@react-three/postprocessing';
import { Component, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import worlds from '../data/worlds.json';

class SceneBoundary extends Component<{ children: React.ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() {
    return this.state.failed ? <div className="scene-fallback" aria-hidden="true">✦</div> : this.props.children;
  }
}

function Flame() {
  const geometry = useMemo(() => {
    const points = [
      [0, -1.05], [.28, -.98], [.48, -.76], [.55, -.44], [.48, -.1],
      [.35, .22], [.23, .53], [.12, .87], [.03, 1.24], [0, 1.55],
    ].map(([x, y]) => new THREE.Vector2(x, y));
    const shape = new THREE.LatheGeometry(points, 64);
    const position = shape.attributes.position;
    for (let i = 0; i < position.count; i++) {
      const y = position.getY(i);
      position.setX(i, position.getX(i) + Math.max(0, y + .3) ** 2 * .12);
    }
    shape.computeVertexNormals();
    return shape;
  }, []);
  return <group scale={.72}>
    <mesh geometry={geometry}>
      <meshPhysicalMaterial color="#e5aa50" emissive="#a74d0b" emissiveIntensity={.5} metalness={.7} roughness={.22} clearcoat={1} />
    </mesh>
    <mesh scale={[.43, .48, .43]} position={[0, -.38, .05]}>
      <sphereGeometry args={[.8, 32, 32]} />
      <meshBasicMaterial color="#ffd89a" transparent opacity={.35} />
    </mesh>
    <pointLight color="#ffb452" intensity={20} distance={5} />
  </group>;
}

function Scene({ selected, reduced }: { selected: number; reduced: boolean }) {
  const group = useRef<THREE.Group>(null);
  useFrame((state, delta) => {
    if (!group.current) return;
    const target = selected * .24;
    group.current.rotation.y = THREE.MathUtils.damp(group.current.rotation.y, target + (reduced ? 0 : state.pointer.x * .12), 2, delta);
    group.current.rotation.x = THREE.MathUtils.damp(group.current.rotation.x, reduced ? 0 : -state.pointer.y * .1, 2, delta);
    state.camera.position.x = THREE.MathUtils.damp(state.camera.position.x, reduced ? 0 : state.pointer.x * .25, 1.5, delta);
    state.camera.lookAt(0, 0, 0);
  });
  return <>
    <color attach="background" args={['#170e19']} />
    <ambientLight intensity={.7} />
    <directionalLight position={[4, 5, 5]} color="#ffe1ad" intensity={3} />
    <pointLight position={[-4, -2, 1]} color="#a23550" intensity={35} />
    <group ref={group}>
      <Float speed={reduced ? 0 : 1.1} rotationIntensity={.08} floatIntensity={.22}>
        <mesh>
          <sphereGeometry args={[1.65, 64, 64]} />
          <meshPhysicalMaterial color="#672735" metalness={.25} roughness={.17} transparent opacity={.42} clearcoat={1} side={THREE.DoubleSide} />
        </mesh>
        <Flame />
        {[0, 1, 2].map((i) => <mesh key={i} rotation={[1.15 + i * .17, .15 + i * .65, .18 - i * .25]}>
          <torusGeometry args={[2.12 + i * .13, .008, 8, 160]} />
          <meshStandardMaterial color="#d5aa70" emissive="#9d602c" emissiveIntensity={.35} metalness={.8} roughness={.3} />
        </mesh>)}
      </Float>
      <Sparkles count={85} scale={[7, 5, 4]} size={2} speed={reduced ? 0 : .18} color="#edc58b" opacity={.65} />
    </group>
  </>;
}

export default function Universe() {
  const [selected, setSelected] = useState(0);
  const [reduced] = useState(() => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [narrow] = useState(() => typeof window !== 'undefined' && window.matchMedia('(max-width: 360px)').matches);
  const [visible, setVisible] = useState(true);
  const canvasWrap = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!canvasWrap.current) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(canvasWrap.current);
    return () => observer.disconnect();
  }, []);
  const world = worlds[selected];
  return <div className="universe">
    <div className="canvas-wrap" aria-hidden="true" ref={canvasWrap}>
      <SceneBoundary><Suspense fallback={<div className="scene-fallback">✦</div>}>
        <Canvas camera={{ position: [0, 0, 7], fov: narrow ? 50 : 40 }} dpr={[1, 1.5]} frameloop={visible && !reduced ? 'always' : 'demand'} gl={{ antialias: true, powerPreference: 'high-performance' }}>
          <Scene selected={selected} reduced={reduced} />
          <EffectComposer><Bloom intensity={.7} luminanceThreshold={.65} luminanceSmoothing={.8} /></EffectComposer>
        </Canvas>
      </Suspense></SceneBoundary>
    </div>
    <div className="world-selector" aria-label="Explore the worlds of MAGS">
      {worlds.map((item, index) => <button key={item.name} type="button" className={index === selected ? 'active' : ''} aria-pressed={index === selected} onClick={() => setSelected(index)}>
        <span>{item.number}</span>{item.name}<span aria-hidden="true">↗</span>
      </button>)}
    </div>
    <div className="portal" aria-live="polite">
      <img src={world.image} alt="" />
      <div><span className="micro">A WORLD TO {world.name.toUpperCase()}</span><p>{world.description}</p><a href={world.href}>{world.label} <span aria-hidden="true">↗</span></a></div>
    </div>
  </div>;
}
