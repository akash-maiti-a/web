import { useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing';
import * as THREE from 'three';
import { pointer, useSectionProgress, reducedMotion, type SceneProps } from './shared';

const waveVert = /* glsl */ `
  uniform float uTime;
  attribute float aSeed;
  varying float vH;
  void main() {
    vec3 p = position;
    float w = sin(p.x * 0.35 + uTime * 0.6) * 0.9 + sin(p.z * 0.5 + uTime * 0.45) * 0.6 + sin((p.x + p.z) * 0.18 - uTime * 0.3) * 1.1;
    p.y += w;
    vH = w;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_PointSize = (1.6 + aSeed * 1.8) * (26.0 / -mv.z);
    gl_Position = projectionMatrix * mv;
  }`;
const waveFrag = /* glsl */ `
  varying float vH;
  void main() {
    vec2 c = gl_PointCoord - 0.5;
    float a = smoothstep(0.5, 0.1, length(c));
    vec3 col = mix(vec3(0.25, 0.55, 1.0), vec3(0.95, 0.98, 1.0), smoothstep(0.4, 2.2, vH));
    gl_FragColor = vec4(col * 1.4, a * 0.75);
  }`;

function Wave() {
  const u = useMemo(() => ({ uTime: { value: 0 } }), []);
  const geo = useMemo(() => {
    const nx = 170, nz = 70;
    const pos = new Float32Array(nx * nz * 3);
    const seed = new Float32Array(nx * nz);
    let k = 0;
    for (let i = 0; i < nx; i++)
      for (let j = 0; j < nz; j++) {
        pos.set([(i - nx / 2) * 0.32, 0, -j * 0.36 + 4], k * 3);
        seed[k++] = Math.random();
      }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1));
    return g;
  }, []);
  useFrame((_, dt) => (u.uTime.value += dt));
  return (
    <points geometry={geo} position={[0, -3.2, -6]}>
      <shaderMaterial vertexShader={waveVert} fragmentShader={waveFrag} uniforms={u} transparent depthWrite={false} blending={THREE.AdditiveBlending} />
    </points>
  );
}

const SHARDS: { pos: [number, number, number]; s: number; kind: 'ico' | 'oct' | 'dod' }[] = [
  { pos: [-4.2, 1.6, -2], s: 1.25, kind: 'oct' },
  { pos: [4.4, 1.9, -3], s: 1.5, kind: 'ico' },
  { pos: [-1.2, -1.6, -1.5], s: 0.9, kind: 'dod' },
  { pos: [2.1, -1.9, -0.5], s: 0.75, kind: 'oct' },
  { pos: [2.0, 3.0, -5], s: 0.85, kind: 'ico' },
];

function Shards() {
  const refs = useRef<THREE.Mesh[]>([]);
  const geos = useMemo(
    () => ({ ico: new THREE.IcosahedronGeometry(1, 0), oct: new THREE.OctahedronGeometry(1, 0), dod: new THREE.DodecahedronGeometry(1, 0) }),
    [],
  );
  const tilt = useRef({ x: 0, y: 0 });
  useFrame(({ clock }, dt) => {
    const k = 1 - Math.exp(-2.5 * Math.min(dt, 0.05));
    tilt.current.x += (pointer.y * 0.5 - tilt.current.x) * k;
    tilt.current.y += (pointer.x * 0.6 - tilt.current.y) * k;
    refs.current.forEach((m, i) => {
      if (!m) return;
      const t = clock.elapsedTime * 0.25 + i;
      m.rotation.set(t * 0.6 + tilt.current.x, t * 0.8 + tilt.current.y, t * 0.2);
      m.position.y = SHARDS[i].pos[1] + Math.sin(t * 2) * 0.15;
    });
  });
  return (
    <>
      {SHARDS.map((d, i) => (
        <mesh key={i} ref={(m) => { if (m) refs.current[i] = m; }} geometry={geos[d.kind]} position={d.pos} scale={d.s}>
          <meshPhysicalMaterial color="#d7ecff" transmission={0.9} roughness={0.35} thickness={0.5} ior={1.45} clearcoat={0.4} flatShading envMapIntensity={1.4} attenuationColor="#9fb8ff" attenuationDistance={2.5} />
        </mesh>
      ))}
    </>
  );
}

function Orb() {
  const ref = useRef<THREE.Mesh>(null!);
  useFrame(({ clock }) => {
    const s = 1 + Math.sin(clock.elapsedTime * 0.8) * 0.04;
    ref.current.scale.setScalar(s);
  });
  return (
    <mesh ref={ref} position={[2.4, 4.1, -9]}>
      <sphereGeometry args={[0.95, 48, 48]} />
      <meshBasicMaterial color={[0.5, 1.3, 2.4]} toneMapped={false} />
    </mesh>
  );
}

export default function GlassScene({ section }: SceneProps) {
  const { camera, size } = useThree();
  const mobile = size.width < 800;
  const prog = useSectionProgress(section, 'top bottom', 'bottom top');
  const still = reducedMotion();
  useFrame(() => {
    const p = prog.current.value;
    camera.position.set(0, 0.6 - p * 1.2, 9 - p * 1.5);
    camera.lookAt(0, 0, -3);
  }, 0);

  return (
    <>
      <color attach="background" args={['#04060c']} />
      <fog attach="fog" args={['#04060c', 10, 30]} />
      <directionalLight position={[3, 5, 6]} intensity={1.4} color="#f0f6ff" />
      <pointLight position={[-3, 2, -6]} intensity={40} color="#38e1ff" distance={16} />
      <pointLight position={[4, -1, -6]} intensity={30} color="#8a6bff" distance={16} />
      <hemisphereLight args={['#1d2840', '#04060c', 0.5]} />
      <Environment resolution={128} frames={1}>
        <Lightformer form="rect" intensity={3} position={[0, 5, 2]} scale={[10, 1.5, 1]} rotation-x={Math.PI / 2} />
        <Lightformer form="rect" intensity={2} color="#38e1ff" position={[-6, 0, 0]} rotation-y={Math.PI / 2} scale={[6, 1, 1]} />
        <Lightformer form="rect" intensity={2} color="#8a6bff" position={[6, 0, 0]} rotation-y={-Math.PI / 2} scale={[6, 1, 1]} />
      </Environment>
      {!mobile && <Orb />}
      <Wave />
      <Shards />
      <EffectComposer multisampling={0} enableNormalPass={false}>
        <Bloom mipmapBlur luminanceThreshold={0.8} intensity={still ? 0.6 : 0.9} />
        <Vignette offset={0.25} darkness={0.8} />
      </EffectComposer>
    </>
  );
}
