import { useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing';
import * as THREE from 'three';
import { useSectionProgress, useParallax, ease, type SceneProps } from './shared';

const RACKS = 18;
const STEP = 1.7;
const LEN = RACKS * STEP;
const LEDS_PER_RACK = 9;

function useBrushedMap() {
  return useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const x = c.getContext('2d')!;
    x.fillStyle = '#606060';
    x.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 900; i++) {
      const v = 70 + Math.random() * 90;
      x.fillStyle = `rgb(${v},${v},${v})`;
      x.fillRect(0, Math.random() * 256, 256, Math.random() * 1.4);
    }
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(1, 4);
    return t;
  }, []);
}

function Racks() {
  const body = useRef<THREE.InstancedMesh>(null!);
  const leds = useRef<THREE.InstancedMesh>(null!);
  const arms = useRef<THREE.InstancedMesh>(null!);
  const rough = useBrushedMap();
  const ledCount = RACKS * 2 * LEDS_PER_RACK;
  const palette = useMemo(
    () => [new THREE.Color(0.45, 2.6, 0.5), new THREE.Color(0.4, 2.1, 2.6), new THREE.Color(0.12, 0.25, 0.18)],
    [],
  );

  useLayoutEffect(() => {
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const s = new THREE.Vector3(1, 1, 1);
    let k = 0;
    for (let side = -1; side <= 1; side += 2) {
      for (let i = 0; i < RACKS; i++) {
        const z = -i * STEP;
        m.compose(new THREE.Vector3(side * 2.55, 1.6, z), q, s);
        body.current.setMatrixAt(i + (side > 0 ? RACKS : 0), m);
        for (let l = 0; l < LEDS_PER_RACK; l++) {
          m.compose(new THREE.Vector3(side * 1.93, 0.55 + l * 0.3, z + ((l * 7) % 5) * 0.12 - 0.25), q, s);
          leds.current.setMatrixAt(k, m);
          leds.current.setColorAt(k, palette[Math.random() < 0.55 ? 0 : Math.random() < 0.5 ? 1 : 2]);
          k++;
        }
      }
    }
    body.current.instanceMatrix.needsUpdate = true;
    leds.current.instanceMatrix.needsUpdate = true;
    leds.current.instanceColor!.needsUpdate = true;
    let a = 0;
    for (let i = 0; i < RACKS; i += 4) {
      const z = -i * STEP - STEP / 2;
      for (const [x, y, sx, sy] of [[-1.85, 1.75, 0.12, 3.5], [1.85, 1.75, 0.12, 3.5], [0, 3.5, 3.82, 0.14]] as const) {
        m.compose(new THREE.Vector3(x, y, z), q, new THREE.Vector3(sx, sy, 0.14));
        arms.current.setMatrixAt(a++, m);
      }
    }
    arms.current.count = a;
    arms.current.instanceMatrix.needsUpdate = true;
  }, [palette]);

  const tick = useRef(0);
  useFrame((_, dt) => {
    tick.current += dt;
    if (tick.current < 0.18) return;
    tick.current = 0;
    for (let n = 0; n < 10; n++) {
      leds.current.setColorAt(Math.floor(Math.random() * ledCount), palette[Math.random() < 0.6 ? 0 : Math.random() < 0.5 ? 1 : 2]);
    }
    leds.current.instanceColor!.needsUpdate = true;
  });

  return (
    <>
      <instancedMesh ref={body} args={[undefined, undefined, RACKS * 2]} castShadow receiveShadow>
        <boxGeometry args={[1.2, 3.2, STEP - 0.08]} />
        <meshPhysicalMaterial color="#39414c" metalness={0.9} roughness={0.38} roughnessMap={rough} envMapIntensity={0.9} />
      </instancedMesh>
      <instancedMesh ref={leds} args={[undefined, undefined, ledCount]}>
        <boxGeometry args={[0.02, 0.05, 0.22]} />
        <meshBasicMaterial toneMapped={false} />
      </instancedMesh>
      <instancedMesh ref={arms} args={[undefined, undefined, 30]}>
        <boxGeometry />
        <meshPhysicalMaterial color="#5a6470" metalness={0.9} roughness={0.38} roughnessMap={rough} />
      </instancedMesh>
    </>
  );
}

function Track() {
  const lights = useRef<THREE.InstancedMesh>(null!);
  const modules = useRef<THREE.Group>(null!);
  useLayoutEffect(() => {
    const m = new THREE.Matrix4();
    for (let i = 0; i < 60; i++) {
      m.makeTranslation(0, 0.03, 4 - i * 0.6);
      lights.current.setMatrixAt(i, m);
    }
    lights.current.instanceMatrix.needsUpdate = true;
  }, []);
  useFrame((_, dt) => {
    modules.current.children.forEach((c, i) => {
      c.position.z += dt * (0.6 + i * 0.07);
      if (c.position.z > 4) c.position.z = -LEN;
    });
  });
  return (
    <>
      {[-0.35, 0.35].map((x) => (
        <mesh key={x} position={[x, 0.04, -LEN / 2 + 2]} receiveShadow>
          <boxGeometry args={[0.05, 0.06, LEN + 8]} />
          <meshPhysicalMaterial color="#8794a3" metalness={0.9} roughness={0.38} />
        </mesh>
      ))}
      <instancedMesh ref={lights} args={[undefined, undefined, 60]}>
        <boxGeometry args={[0.3, 0.012, 0.06]} />
        <meshBasicMaterial color={[1.6, 2.2, 2.6]} toneMapped={false} />
      </instancedMesh>
      <group ref={modules}>
        {Array.from({ length: 5 }, (_, i) => (
          <mesh key={i} position={[0, 0.16, -i * (LEN / 5)]} castShadow>
            <boxGeometry args={[0.5, 0.2, 0.7]} />
            <meshStandardMaterial color="#0b2a10" emissive="#7cff6b" emissiveIntensity={2.2} toneMapped={false} roughness={0.4} />
          </mesh>
        ))}
      </group>
    </>
  );
}

function Cables() {
  const geos = useMemo(() => {
    const cols = ['#ff4a2d', '#ffc832', '#7cff6b', '#3b7dff'];
    return cols.map((c, i) => {
      const pts: THREE.Vector3[] = [];
      const x = -0.9 + i * 0.6;
      for (let k = 0; k <= 12; k++) {
        const z = 3 - k * (LEN / 12);
        const sag = k % 2 === 0 ? 0 : 0.16 + i * 0.03;
        pts.push(new THREE.Vector3(x, 3.42 - sag, z));
      }
      return { c, g: new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 200, 0.014, 6) };
    });
  }, []);
  return (
    <>
      {geos.map(({ c, g }) => (
        <mesh key={c} geometry={g}>
          <meshStandardMaterial color={c} roughness={0.6} metalness={0} emissive={c} emissiveIntensity={0.35} />
        </mesh>
      ))}
    </>
  );
}

export default function TunnelScene({ section }: SceneProps) {
  const { camera, size } = useThree();
  const prog = useSectionProgress(section, 'top bottom', 'bottom top');
  useParallax(0.1);
  const mobile = size.width < 800;

  useFrame(({ clock }) => {
    const p = ease(prog.current.value);
    const z = 6 - p * (LEN - 8);
    camera.position.set(Math.sin(clock.elapsedTime * 0.3) * 0.05, 1.45 + Math.sin(clock.elapsedTime * 0.5) * 0.02, z);
    camera.lookAt(0, 1.3, z - 10);
    (camera as THREE.PerspectiveCamera).fov = mobile ? 62 : 48;
    camera.updateProjectionMatrix();
  }, 0);

  return (
    <>
      <color attach="background" args={['#040608']} />
      <fogExp2 attach="fog" args={['#05080a', 0.075]} />

      <directionalLight position={[2, 6, 6]} intensity={1.3} color="#eaf4ff" castShadow shadow-mapSize={[1024, 1024]} shadow-camera-left={-6} shadow-camera-right={6} shadow-camera-top={6} shadow-camera-bottom={-6} shadow-camera-far={40} />
      <pointLight position={[0, 2, -LEN + 2]} intensity={120} color="#38e1ff" distance={30} />
      <pointLight position={[0, 3, 2]} intensity={10} color="#7cff6b" distance={8} />
      <hemisphereLight args={['#203040', '#060708', 0.45]} />

      <Environment resolution={128} frames={1}>
        <Lightformer form="rect" intensity={2.5} position={[0, 5, -8]} rotation-x={Math.PI / 2} scale={[3, 30, 1]} />
        <Lightformer form="rect" intensity={1.5} color="#38e1ff" position={[0, 2, -30]} scale={[6, 4, 1]} />
      </Environment>

      <mesh rotation-x={-Math.PI / 2} position={[0, 0, -LEN / 2]} receiveShadow>
        <planeGeometry args={[8, LEN + 20]} />
        <meshPhysicalMaterial color="#121619" metalness={0.1} roughness={0.85} />
      </mesh>
      <mesh rotation-x={Math.PI / 2} position={[0, 3.9, -LEN / 2]}>
        <planeGeometry args={[8, LEN + 20]} />
        <meshPhysicalMaterial color="#0b0e11" metalness={0} roughness={0.9} />
      </mesh>

      <Racks />
      <Track />
      <Cables />

      <EffectComposer multisampling={0} enableNormalPass={false}>
        <Bloom mipmapBlur luminanceThreshold={0.9} intensity={1.1} />
        <Vignette offset={0.2} darkness={0.85} />
      </EffectComposer>
    </>
  );
}
