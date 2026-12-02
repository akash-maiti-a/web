import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing';
import * as THREE from 'three';
import { useSectionProgress, useParallax, ease, range, type SceneProps } from './shared';

const GRID = 15;
const SP = 2.1;

type Pal = { bg: string; fog: string; tower: string; window: THREE.Color; core: THREE.Color; halo: THREE.Color; rim: string; dash: THREE.Color };
const PALETTES: Record<string, Pal> = {
  blue: { bg: '#04070c', fog: '#060b12', tower: '#1a2533', window: new THREE.Color(1.1, 1.6, 2.2), core: new THREE.Color(3, 3.2, 3.4), halo: new THREE.Color(0.2, 0.9, 1.4), rim: '#38e1ff', dash: new THREE.Color(1.2, 2.4, 3) },
  red: { bg: '#0a0405', fog: '#120607', tower: '#2a1517', window: new THREE.Color(2.6, 0.8, 0.45), core: new THREE.Color(3.4, 3, 2.8), halo: new THREE.Color(1.6, 0.35, 0.15), rim: '#ff4a2d', dash: new THREE.Color(3, 1, 0.6) },
};

const hash = (x: number, y: number) => {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return s - Math.floor(s);
};

const ORG_SPOTS: [number, number, number][] = [
  [-3.2, 0, -3.2],
  [3.4, 0, -2.8],
  [-2.9, 0, 3.4],
  [3.1, 0, 3.0],
];

// Tower layout (shared by real + mirrored instances). Centre is kept clear for the beam.
function layout() {
  const out: { x: number; z: number; h: number; w: number }[] = [];
  for (let i = 0; i < GRID; i++)
    for (let j = 0; j < GRID; j++) {
      const x = (i - (GRID - 1) / 2) * SP;
      const z = (j - (GRID - 1) / 2) * SP;
      const d = Math.hypot(x, z);
      if (d < 2.4) continue;
      if (Math.abs(x) < 1.6 && z > 0) continue;
      if (hash(i, j) < 0.12) continue;
      if (ORG_SPOTS.some(([ox, , oz]) => Math.hypot(x - ox, z - oz) < 2.0)) continue;
      const h = 1.2 + Math.pow(hash(j, i), 2.2) * 9 + Math.max(0, 8 - d) * 0.6;
      out.push({ x, z, h, w: 0.9 + hash(i + 3, j) * 0.7 });
    }
  return out;
}

function useTowerMaterial(pal: Pal, mirror: boolean) {
  const time = useRef({ value: 0 });
  const mat = useMemo(() => {
    const m = new THREE.MeshStandardMaterial({ color: pal.tower, metalness: 0.5, roughness: 0.55, side: mirror ? THREE.BackSide : THREE.FrontSide });
    m.onBeforeCompile = (sh) => {
      sh.uniforms.uTime = time.current;
      sh.uniforms.uWin = { value: pal.window };
      sh.uniforms.uMirror = { value: mirror ? 1 : 0 };
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', `#include <common>\nuniform float uTime; uniform float uMirror; varying vec3 vWp; varying vec3 vLn; flat varying float vId;`)
        .replace(
          '#include <project_vertex>',
          `vec4 wpos = modelMatrix * instanceMatrix * vec4(transformed, 1.0);
           if (uMirror > 0.5) { wpos.x += sin(wpos.y * 2.4 + uTime * 1.6) * 0.06 * clamp(-wpos.y * 0.25, 0.0, 1.0); }
           vWp = wpos.xyz; vLn = normal; vId = float(gl_InstanceID);
           vec4 mvPosition = viewMatrix * wpos;
           gl_Position = projectionMatrix * mvPosition;`,
        );
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', `#include <common>\nuniform vec3 uWin; uniform float uTime; uniform float uMirror; varying vec3 vWp; varying vec3 vLn; flat varying float vId;\nfloat h21(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }`)
        .replace(
          '#include <emissivemap_fragment>',
          `#include <emissivemap_fragment>
           if (abs(vLn.y) < 0.5) {
             float u = abs(vLn.x) > 0.5 ? vWp.z : vWp.x;
             vec2 cell = floor(vec2(u * 5.0, abs(vWp.y) * 3.2));
             vec2 f = fract(vec2(u * 5.0, abs(vWp.y) * 3.2));
             float lit = step(0.7, h21(cell + vId * 1.37 + floor(uTime * 0.15 + h21(cell) * 4.0) * 0.01));
             float box = step(0.2, f.x) * step(f.x, 0.75) * step(0.25, f.y) * step(f.y, 0.7);
             float fade = uMirror > 0.5 ? 0.45 : 1.0;
             totalEmissiveRadiance += uWin * lit * box * fade * (0.6 + 0.6 * h21(cell + 7.0));
           }`,
        );
    };
    return m;
  }, [pal, mirror]);
  useFrame((_, dt) => (time.current.value += dt));
  return mat;
}

function Towers({ pal, mirror }: { pal: Pal; mirror: boolean }) {
  const ref = useRef<THREE.InstancedMesh>(null!);
  const items = useMemo(layout, []);
  const mat = useTowerMaterial(pal, mirror);
  useLayoutEffect(() => {
    const m = new THREE.Matrix4();
    items.forEach((t, i) => {
      m.compose(new THREE.Vector3(t.x, (mirror ? -1 : 1) * t.h / 2, t.z), new THREE.Quaternion(), new THREE.Vector3(t.w, t.h * (mirror ? -1 : 1), t.w));
      ref.current.setMatrixAt(i, m);
    });
    ref.current.instanceMatrix.needsUpdate = true;
  }, [items, mirror]);
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, items.length]} material={mat}>
      <boxGeometry />
    </instancedMesh>
  );
}

const ORG_H = [5.5, 4.2, 6.4, 3.6];

function OrgNodes({ pal, interactive }: { pal: Pal; interactive: boolean }) {
  const [focus, setFocus] = useState<number | null>(null);
  useEffect(() => {
    const on = (e: Event) => setFocus((e as CustomEvent).detail);
    window.addEventListener('org-focus', on);
    return () => window.removeEventListener('org-focus', on);
  }, []);
  const alert = useMemo(() => new THREE.Color('#ff4a2d'), []);
  const idle = useMemo(() => new THREE.Color('#5d7b98'), []);
  return (
    <>
      {ORG_SPOTS.map((p, i) => {
        const on = focus === i;
        return (
          <group key={i} position={p}>
            <mesh
              position-y={ORG_H[i] / 2}
              onPointerOver={interactive ? (e) => { e.stopPropagation(); window.dispatchEvent(new CustomEvent('org-hover-3d', { detail: i })); setFocus(i); } : undefined}
              onPointerOut={interactive ? () => { window.dispatchEvent(new CustomEvent('org-hover-3d', { detail: null })); setFocus(null); } : undefined}
            >
              <boxGeometry args={[1.4, ORG_H[i], 1.4]} />
              <meshStandardMaterial color={on ? '#3a1410' : pal.tower} metalness={0.9} roughness={0.38} emissive={on ? alert : idle} emissiveIntensity={on ? 1.6 : 0.18} />
            </mesh>
            <lineSegments position-y={ORG_H[i] / 2}>
              <edgesGeometry args={[new THREE.BoxGeometry(1.42, ORG_H[i] + 0.02, 1.42)]} />
              <lineBasicMaterial color={on ? '#ff4a2d' : '#38e1ff'} transparent opacity={on ? 1 : 0.6} toneMapped={false} />
            </lineSegments>
            <mesh rotation-x={-Math.PI / 2} position-y={0.02}>
              <ringGeometry args={[1.25, 1.35, 48]} />
              <meshBasicMaterial color={on ? [3, 0.6, 0.3] : [0.3, 1.2, 1.6]} toneMapped={false} transparent opacity={0.9} />
            </mesh>
          </group>
        );
      })}
    </>
  );
}

const beamVert = /* glsl */ `
  varying vec3 vN; varying vec3 vV; varying float vY;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); vY = position.y;
    gl_Position = projectionMatrix * mv;
  }`;
const beamFrag = /* glsl */ `
  uniform vec3 uCol; uniform float uPow; uniform float uTime;
  varying vec3 vN; varying vec3 vV; varying float vY;
  void main() {
    float f = pow(abs(dot(vN, vV)), uPow);
    float pulse = 0.85 + 0.15 * sin(vY * 1.5 - uTime * 4.0);
    float ends = smoothstep(30.0, 18.0, abs(vY));
    gl_FragColor = vec4(uCol * f * pulse, f * ends);
  }`;

function Beam({ pal }: { pal: Pal }) {
  const u1 = useMemo(() => ({ uCol: { value: pal.core }, uPow: { value: 1.5 }, uTime: { value: 0 } }), [pal]);
  const u2 = useMemo(() => ({ uCol: { value: pal.halo }, uPow: { value: 2.5 }, uTime: { value: 0 } }), [pal]);
  const dashes = useRef<THREE.InstancedMesh>(null!);
  const seeds = useMemo(() => Array.from({ length: 90 }, (_, i) => ({ a: hash(i, 1) * Math.PI * 2, r: 0.5 + hash(i, 2) * 5, y: (hash(i, 3) - 0.5) * 30, s: 1 + hash(i, 4) * 3 })), []);
  const m = useMemo(() => new THREE.Matrix4(), []);
  useFrame((_, dt) => {
    u1.uTime.value += dt;
    u2.uTime.value += dt;
    seeds.forEach((d, i) => {
      d.y += dt * d.s;
      if (d.y > 15) d.y = -15;
      m.makeTranslation(Math.cos(d.a) * d.r, d.y, Math.sin(d.a) * d.r);
      dashes.current.setMatrixAt(i, m);
    });
    dashes.current.instanceMatrix.needsUpdate = true;
  });
  return (
    <>
      <mesh>
        <cylinderGeometry args={[0.11, 0.11, 60, 16, 1, true]} />
        <shaderMaterial vertexShader={beamVert} fragmentShader={beamFrag} uniforms={u1} transparent depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
      </mesh>
      <mesh>
        <cylinderGeometry args={[1.1, 1.1, 60, 32, 1, true]} />
        <shaderMaterial vertexShader={beamVert} fragmentShader={beamFrag} uniforms={u2} transparent depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
      </mesh>
      <instancedMesh ref={dashes} args={[undefined, undefined, seeds.length]}>
        <boxGeometry args={[0.025, 0.35, 0.025]} />
        <meshBasicMaterial color={pal.dash} toneMapped={false} />
      </instancedMesh>
    </>
  );
}

const waterFrag = /* glsl */ `
  uniform float uTime; uniform float uOpacity; uniform vec3 uCol;
  varying vec2 vUv;
  void main() {
    vec2 p = vUv * 60.0;
    float r = sin(p.x * 1.3 + uTime * 0.8) * sin(p.y * 1.1 - uTime * 0.6) * 0.5 + 0.5;
    float d = length(vUv - 0.5);
    gl_FragColor = vec4(uCol + r * 0.025, uOpacity * (0.82 + r * 0.18) );
  }`;

function Water({ pal, opacity }: { pal: Pal; opacity: React.MutableRefObject<number> }) {
  const u = useMemo(() => ({ uTime: { value: 0 }, uOpacity: { value: 0.6 }, uCol: { value: new THREE.Color(pal.bg) } }), [pal]);
  useFrame((_, dt) => {
    u.uTime.value += dt;
    u.uOpacity.value = opacity.current;
  });
  return (
    <mesh rotation-x={-Math.PI / 2} position-y={0.001}>
      <planeGeometry args={[80, 80]} />
      <shaderMaterial vertexShader={`varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`} fragmentShader={waterFrag} uniforms={u} transparent />
    </mesh>
  );
}

export default function CityScene({ section, variant = 'blue' }: SceneProps) {
  const pal = PALETTES[variant] ?? PALETTES.blue;
  const interactive = variant === 'blue';
  const { camera, size } = useThree();
  const mobile = size.width < 800;
  const prog = useSectionProgress(section, 'top bottom', 'bottom top');
  const waterOpacity = useRef(0.6);
  const look = useMemo(() => new THREE.Vector3(), []);
  useParallax(0.08);

  useFrame(({ clock }) => {
    const p = prog.current.value;
    const cam = camera as THREE.PerspectiveCamera;
    if (interactive) {
      const a = ease(range(p, 0.15, 0.7));
      const orbit = a * 0.75;
      const r = THREE.MathUtils.lerp(mobile ? 17 : 15, mobile ? 34 : 27, a);
      const y = THREE.MathUtils.lerp(0.35, mobile ? 30 : 23, a);
      camera.position.set(Math.sin(orbit) * r, y, Math.cos(orbit) * r);
      look.set(mobile ? 0 : -2.5 * a, THREE.MathUtils.lerp(4.2, 0, a), 0);
      camera.lookAt(look);
      cam.fov = THREE.MathUtils.lerp(mobile ? 70 : 55, mobile ? 40 : 32, a);
      waterOpacity.current = THREE.MathUtils.lerp(0.55, 0.97, a);
    } else {
      const t = clock.elapsedTime * 0.05 + p * 0.8;
      const r = THREE.MathUtils.lerp(26, 17, ease(p));
      camera.position.set(Math.sin(t) * r, THREE.MathUtils.lerp(9, 3.5, ease(p)), Math.cos(t) * r);
      camera.lookAt(0, 3, 0);
      cam.fov = mobile ? 65 : 45;
      waterOpacity.current = 0.6;
    }
    cam.updateProjectionMatrix();
  }, 0);

  return (
    <>
      <color attach="background" args={[pal.bg]} />
      <fog attach="fog" args={[pal.fog, 14, 60]} />

      <directionalLight position={[8, 14, 6]} intensity={0.9} color="#dfeaff" />
      <pointLight position={[0, 6, -8]} intensity={160} color={pal.rim} distance={40} />
      <hemisphereLight args={['#22344a', pal.bg, 0.6]} />

      <Environment resolution={64} frames={1}>
        <Lightformer form="rect" intensity={1.4} color={pal.rim} position={[0, 10, 0]} rotation-x={Math.PI / 2} scale={[20, 20, 1]} />
      </Environment>

      <Towers pal={pal} mirror={false} />
      <Towers pal={pal} mirror />
      <Water pal={pal} opacity={waterOpacity} />
      {interactive && <OrgNodes pal={pal} interactive />}
      <Beam pal={pal} />

      <EffectComposer multisampling={0} enableNormalPass={false}>
        <Bloom mipmapBlur luminanceThreshold={0.85} intensity={1.0} />
        <Vignette offset={0.25} darkness={0.85} />
      </EffectComposer>
    </>
  );
}
