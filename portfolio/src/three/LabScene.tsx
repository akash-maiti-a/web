import { useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { MeshReflectorMaterial, RoundedBox, SpotLight, Environment, Lightformer } from '@react-three/drei';
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing';
import * as THREE from 'three';
import { experience } from '../data/profile';
import { useSectionProgress, useParallax, ease, makeLabelTexture, type SceneProps } from './shared';

const GAP = 7;
const N = experience.length;

function panelTexture(i: number) {
  const r = experience[i];
  return makeLabelTexture((ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, '#0b1a26');
    g.addColorStop(1, '#05080d');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(56,225,255,0.07)';
    ctx.lineWidth = 1;
    for (let x = 0; x < w; x += 32) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
    for (let y = 0; y < h; y += 32) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
    ctx.fillStyle = '#8a97a5';
    ctx.font = '500 26px "JetBrains Mono Variable", monospace';
    ctx.fillText(`${r.start} – ${r.end}`.toUpperCase(), 56, 80);
    ctx.textAlign = 'right';
    ctx.fillStyle = r.end === 'Present' ? '#7cff6b' : '#8a97a5';
    ctx.fillText(r.end === 'Present' ? 'CURRENT' : 'PAST ROLE', w - 56, 80);
    ctx.textAlign = 'left';
    ctx.fillStyle = '#e8eef4';
    (ctx as any).fontStretch = 'expanded';
    const title = r.role.toUpperCase();
    let size = 84;
    ctx.font = `800 ${size}px "Archivo Variable", sans-serif`;
    while (ctx.measureText(title).width > w - 112 && size > 40) {
      size -= 4;
      ctx.font = `800 ${size}px "Archivo Variable", sans-serif`;
    }
    ctx.fillText(title, 56, h / 2 + 10);
    (ctx as any).fontStretch = 'normal';
    ctx.fillStyle = '#38e1ff';
    ctx.font = '500 30px "JetBrains Mono Variable", monospace';
    const org = r.company.length > 46 ? r.company.slice(0, 44) + '…' : r.company;
    ctx.fillText(org, 56, h / 2 + 70);
    ctx.fillStyle = '#8a97a5';
    ctx.font = '500 24px "JetBrains Mono Variable", monospace';
    ctx.fillText(r.tags.slice(0, 3).join(', '), 56, h - 60);
    for (let b = 0; b < 18; b++) {
      const bh = 10 + ((b * 37 + i * 11) % 40);
      ctx.fillStyle = b % 5 === 0 ? 'rgba(56,225,255,0.9)' : 'rgba(232,238,244,0.25)';
      ctx.fillRect(w - 56 - 18 * 14 + b * 14, h - 60 - bh, 8, bh);
    }
  });
}

function Panel({ i, mobile }: { i: number; mobile: boolean }) {
  const tex = useMemo(() => panelTexture(i), [i]);
  const group = useRef<THREE.Group>(null!);
  const side = i % 2 === 0 ? -1 : 1;
  const base = useMemo(() => new THREE.Vector3(mobile ? 0 : 2.9 + side * 0.25, mobile ? 2.3 : 1.75, -i * GAP), [i, side, mobile]);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime + i;
    group.current.position.set(base.x, base.y + Math.sin(t * 0.8) * 0.08, base.z);
    group.current.rotation.y = (mobile ? 0 : -0.38) + Math.sin(t * 0.4) * 0.03;
  });
  return (
    <group ref={group}>
      <RoundedBox args={[3.4, 2.2, 0.16]} radius={0.07} smoothness={4} castShadow>
        <meshPhysicalMaterial color="#cfe9ff" transmission={0.9} roughness={0.35} thickness={0.5} ior={1.45} clearcoat={0.4} metalness={0} envMapIntensity={1.2} />
      </RoundedBox>
      <lineSegments position-z={0}>
        <edgesGeometry args={[new THREE.BoxGeometry(3.42, 2.22, 0.18)]} />
        <lineBasicMaterial color="#9fe9ff" transparent opacity={0.55} />
      </lineSegments>
      <mesh position-z={0.09}>
        <planeGeometry args={[3.1, 1.94]} />
        <meshBasicMaterial map={tex} toneMapped={false} />
      </mesh>
    </group>
  );
}

function WallStrips() {
  const ref = useRef<THREE.InstancedMesh>(null!);
  const n = 16;
  useLayoutEffect(() => {
    const m = new THREE.Matrix4();
    for (let i = 0; i < n; i++) {
      const z = 4 - i * 3.2;
      m.makeTranslation(-5.96, 2.2, z);
      ref.current.setMatrixAt(i * 2, m);
      m.makeTranslation(5.96, 2.2, z);
      ref.current.setMatrixAt(i * 2 + 1, m);
    }
    ref.current.instanceMatrix.needsUpdate = true;
  }, []);
  return (
    <>
      <instancedMesh ref={ref} args={[undefined, undefined, n * 2]}>
        <boxGeometry args={[0.04, 2.6, 0.08]} />
        <meshBasicMaterial color={[1.1, 1.35, 1.6]} toneMapped={false} />
      </instancedMesh>
      <mesh position={[0, 6.05, -12]}>
        <boxGeometry args={[0.06, 0.03, 52]} />
        <meshBasicMaterial color={[1.4, 1.8, 2.2]} toneMapped={false} />
      </mesh>
    </>
  );
}

function DottedLights() {
  const ref = useRef<THREE.InstancedMesh>(null!);
  const count = 2 * 40;
  useLayoutEffect(() => {
    const m = new THREE.Matrix4();
    for (let i = 0; i < 40; i++) {
      m.makeTranslation(-5.6, 0.04, 6 - i * 1.25);
      ref.current.setMatrixAt(i, m);
      m.makeTranslation(5.6, 0.04, 6 - i * 1.25);
      ref.current.setMatrixAt(40 + i, m);
    }
    ref.current.instanceMatrix.needsUpdate = true;
  }, []);
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, count]}>
      <sphereGeometry args={[0.035, 8, 8]} />
      <meshBasicMaterial color={[0.6, 2.4, 3]} toneMapped={false} />
    </instancedMesh>
  );
}

export default function LabScene({ section }: SceneProps) {
  const { camera, size } = useThree();
  const prog = useSectionProgress(section, 'top top', 'bottom bottom');
  useParallax(0.1);
  const look = useMemo(() => new THREE.Vector3(), []);
  const mobile = size.width < 800;

  useFrame(() => {
    const p = ease(prog.current.value);
    const z = 6 - p * (N - 1 + 0.4) * GAP;
    const cam = camera as THREE.PerspectiveCamera;
    camera.position.set(mobile ? 0 : -0.4, mobile ? 1.9 : 1.75, z + (mobile ? 7.2 : 5.6));
    look.set(mobile ? 0 : 1.15, mobile ? 1.7 : 1.55, z - 4);
    camera.lookAt(look);
    if (cam.fov !== (mobile ? 62 : 42)) { cam.fov = mobile ? 62 : 42; cam.updateProjectionMatrix(); }
  }, 0);

  return (
    <>
      <color attach="background" args={['#0b0c0e']} />
      <fog attach="fog" args={['#0b0c0e', 6, 26]} />

      <SpotLight position={[-2.4, 5.8, -3]} target-position={[-1.5, 0, -6]} angle={0.42} penumbra={0.6} distance={12} attenuation={7} anglePower={4} opacity={0.45} intensity={60} color="#eaf4ff" castShadow shadow-mapSize={[1024, 1024]} />
      <SpotLight position={[2.6, 5.8, -17]} angle={0.42} penumbra={0.6} distance={12} attenuation={7} anglePower={4} opacity={0.45} intensity={60} color="#eaf4ff" />
      <pointLight position={[0, 2.5, -(N * GAP)]} intensity={40} color="#38e1ff" distance={30} />
      <hemisphereLight args={['#2a2f36', '#0b0c0e', 0.55]} />

      <Environment resolution={128} frames={1}>
        <Lightformer form="rect" intensity={2} position={[0, 4, 0]} scale={[10, 1, 1]} rotation-x={Math.PI / 2} />
        <Lightformer form="rect" intensity={1.2} color="#38e1ff" position={[-5, 1, 0]} rotation-y={Math.PI / 2} scale={[20, 0.3, 1]} />
      </Environment>

      <mesh position={[0, 3, -12]}>
        <boxGeometry args={[12, 6.2, 52]} />
        <meshPhysicalMaterial color="#16181c" metalness={0} roughness={0.85} side={THREE.BackSide} />
      </mesh>

      <mesh rotation-x={-Math.PI / 2} position={[0, 0, -12]} receiveShadow>
        <planeGeometry args={[12, 52]} />
        <MeshReflectorMaterial
          blur={[300, 80]}
          resolution={512}
          mixBlur={1}
          mixStrength={40}
          roughness={1}
          depthScale={1.1}
          minDepthThreshold={0.4}
          maxDepthThreshold={1.4}
          color="#0d0f12"
          metalness={0.6}
          mirror={0}
        />
      </mesh>

      <DottedLights />
      <WallStrips />
      {experience.map((_, i) => (
        <Panel key={i} i={i} mobile={mobile} />
      ))}

      <EffectComposer multisampling={0} enableNormalPass={false}>
        <Bloom mipmapBlur luminanceThreshold={0.85} intensity={0.7} />
        <Vignette offset={0.25} darkness={0.8} />
      </EffectComposer>
    </>
  );
}
