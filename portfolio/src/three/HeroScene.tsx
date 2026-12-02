import { useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import { EffectComposer, Bloom, Vignette, ChromaticAberration } from '@react-three/postprocessing';
import { BlendFunction } from 'postprocessing';
import * as THREE from 'three';
import { useSectionProgress, useParallax, ease, range, type SceneProps } from './shared';

const gridVert = /* glsl */ `
  uniform vec2 uSubject;
  uniform float uTime;
  varying vec2 vP;
  varying float vDepth;
  varying float vWell;
  void main() {
    vec3 p = position;
    vec2 d = p.xy - uSubject;
    float r2 = dot(d, d);
    float well = exp(-r2 / 7.0);
    p.z -= 1.9 * well;
    p.z += 0.06 * sin(p.x * 0.6 + uTime * 0.6) * (1.0 - well);
    vP = position.xy;
    vWell = well;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    vDepth = -mv.z;
    gl_Position = projectionMatrix * mv;
  }
`;
const gridFrag = /* glsl */ `
  uniform vec2 uSubject;
  uniform float uTime;
  uniform float uFade;
  varying vec2 vP;
  varying float vDepth;
  varying float vWell;
  float line(vec2 p, float s, float w) {
    vec2 g = abs(fract(p / s - 0.5) - 0.5) / fwidth(p / s);
    return 1.0 - min(min(g.x, g.y) / w, 1.0);
  }
  void main() {
    vec2 p = vP;
    float band = smoothstep(0.0, 0.08, 1.0 - abs(p.y - (-4.0 + 0.4 * sin(uTime * 0.7))) / 0.32);
    float jitter = step(0.6, fract(sin(floor(uTime * 9.0)) * 43758.5)) * band;
    p.x += jitter * 0.9;
    float coarse = line(p, 1.0, 1.0);
    float fine = line(p, 0.25, 1.0) * smoothstep(0.05, 0.6, vWell);
    float finer = line(p, 0.0625, 1.0) * smoothstep(0.45, 0.95, vWell);
    float a = max(coarse * 0.55, max(fine * 0.75, finer * 0.6));
    vec3 col = mix(vec3(0.55, 0.68, 0.8), vec3(0.85, 0.98, 1.0), vWell);
    col += vec3(0.22, 0.88, 1.0) * vWell * 0.9;
    col = mix(col, vec3(0.2, 0.55, 1.0), band * jitter * 0.8);
    col += vec3(1.0, 0.36, 0.18) * band * 0.25 * line(p + vec2(0.06, 0.0), 1.0, 1.0);
    float fog = exp(-pow(vDepth * 0.055, 2.0));
    gl_FragColor = vec4(col * (0.6 + vWell * 1.6), a * fog * uFade);
  }
`;

function Fabric({ subject }: { subject: THREE.Vector2 }) {
  const mat = useRef<THREE.ShaderMaterial>(null!);
  const uniforms = useMemo(
    () => ({ uSubject: { value: subject.clone() }, uTime: { value: 0 }, uFade: { value: 1 } }),
    [],
  );
  uniforms.uSubject.value.copy(subject);
  useFrame((_, dt) => (mat.current.uniforms.uTime.value += dt));
  return (
    <mesh rotation-x={-Math.PI / 2} position={[0, -1.4, 0]}>
      <planeGeometry args={[70, 46, 280, 184]} />
      <shaderMaterial
        ref={mat}
        vertexShader={gridVert}
        fragmentShader={gridFrag}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </mesh>
  );
}

function shieldGeometry() {
  const s = new THREE.Shape();
  s.moveTo(0, 1.25);
  s.bezierCurveTo(0.45, 1.05, 0.8, 1.0, 1.05, 1.02);
  s.bezierCurveTo(1.08, 0.2, 0.85, -0.75, 0, -1.3);
  s.bezierCurveTo(-0.85, -0.75, -1.08, 0.2, -1.05, 1.02);
  s.bezierCurveTo(-0.8, 1.0, -0.45, 1.05, 0, 1.25);
  const g = new THREE.ExtrudeGeometry(s, {
    depth: 0.32,
    bevelEnabled: true,
    bevelThickness: 0.16,
    bevelSize: 0.12,
    bevelSegments: 10,
    curveSegments: 48,
  });
  g.center();
  // Convex face: bulge front/back so the chrome reflects a sweep of the environment, not one flat patch
  const pos = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    const k = Math.max(0, 1 - (x * x) / 1.25 - (y * y) / 1.9);
    pos.setZ(i, z + Math.sign(z) * 0.38 * k);
  }
  g.computeVertexNormals();
  return g;
}

function IdentityNode({ position }: { position: THREE.Vector3 }) {
  const group = useRef<THREE.Group>(null!);
  const shield = useRef<THREE.Mesh>(null!);
  const cluster = useRef<THREE.Group>(null!);
  const geo = useMemo(shieldGeometry, []);
  const ico = useMemo(() => new THREE.IcosahedronGeometry(2.1, 2), []);
  const edges = useMemo(() => new THREE.EdgesGeometry(ico, 1), [ico]);
  const particles = useMemo(() => {
    const n = 520;
    const a = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const r = 2.6 + Math.random() * 3.2;
      const t = Math.random() * Math.PI * 2;
      const ph = Math.acos(2 * Math.random() - 1);
      a.set([r * Math.sin(ph) * Math.cos(t), r * Math.cos(ph) * 0.6, r * Math.sin(ph) * Math.sin(t)], i * 3);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(a, 3));
    return g;
  }, []);
  const pts = useRef<THREE.Points>(null!);

  useFrame(({ clock }, dt) => {
    const t = clock.elapsedTime;
    shield.current.rotation.y = Math.sin(t * 0.3) * 0.55 - 0.25;
    shield.current.rotation.x = Math.sin(t * 0.5) * 0.08;
    shield.current.position.y = Math.sin(t * 0.8) * 0.08;
    cluster.current.rotation.y -= dt * 0.06;
    cluster.current.rotation.z = Math.sin(t * 0.2) * 0.1;
    pts.current.rotation.y += dt * 0.025;
  });

  return (
    <group ref={group} position={position}>
      <mesh ref={shield} geometry={geo} scale={1.2}>
        <meshPhysicalMaterial color="#dfe8f2" metalness={1} roughness={0.07} clearcoat={1} clearcoatRoughness={0.05} envMapIntensity={1.6} />
      </mesh>
      <group ref={cluster}>
        <lineSegments geometry={edges}>
          <lineBasicMaterial color="#9fdcff" transparent opacity={0.22} />
        </lineSegments>
        <points geometry={ico}>
          <pointsMaterial color="#c8f4ff" size={0.045} sizeAttenuation transparent opacity={0.9} />
        </points>
      </group>
      <points ref={pts} geometry={particles}>
        <pointsMaterial color="#8fdfff" size={0.022} sizeAttenuation transparent opacity={0.55} depthWrite={false} />
      </points>
    </group>
  );
}

export default function HeroScene({ section }: SceneProps) {
  const { size, camera } = useThree();
  const mobile = size.width < 800;
  const subject3 = useMemo(() => (mobile ? new THREE.Vector3(0, 1.35, -1) : new THREE.Vector3(2.4, 0.7, 0)), [mobile]);
  const subject2 = useMemo(() => new THREE.Vector2(subject3.x, -subject3.z), [subject3]);
  const fold = useRef<THREE.Group>(null!);
  const prog = useSectionProgress(section, 'top top', 'bottom top');
  useParallax(0.12);

  useFrame(() => {
    const p = ease(range(prog.current.value, 0, 1));
    const z = mobile ? 13 : 9.5;
    camera.position.set(0, 1.5 + p * 1.2, z - p * 1.5);
    camera.lookAt(mobile ? 0 : 1.1, 0.4 - p * 0.3, 0);
    fold.current.rotation.x = p * 0.95;
    fold.current.position.set(0, -p * 2.2, -p * 4);
  }, 0);

  return (
    <>
      <color attach="background" args={['#030407']} />
      <fog attach="fog" args={['#030407', 12, 38]} />

      <directionalLight position={[4, 6, 5]} intensity={1.6} color="#eaf4ff" />
      <pointLight position={[subject3.x - 1, subject3.y + 1, subject3.z - 3]} intensity={30} color="#38e1ff" distance={12} />
      <hemisphereLight args={['#1b2a3a', '#05070b', 0.5]} />

      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={3} color="#ffffff" position={[0, 5, -6]} scale={[12, 2, 1]} />
        <Lightformer form="rect" intensity={2.4} color="#38e1ff" position={[-6, 1, 0]} rotation-y={Math.PI / 2} scale={[8, 0.6, 1]} />
        <Lightformer form="rect" intensity={1.6} color="#ff6a3d" position={[7, -0.5, -1]} rotation-y={-Math.PI / 2} scale={[5, 0.25, 1]} />
        <Lightformer form="ring" intensity={1.5} color="#ffffff" position={[0, -2, 6]} scale={3} />
        <Lightformer form="rect" intensity={4} color="#ffffff" position={[0, 3, 8]} scale={[14, 0.8, 1]} />
        <Lightformer form="rect" intensity={1.6} color="#bfe9ff" position={[0, 0.6, 9]} scale={[14, 0.35, 1]} />
        <Lightformer form="rect" intensity={2.4} color="#38e1ff" position={[-3, -2.2, 8]} scale={[6, 0.5, 1]} />
      </Environment>

      <group ref={fold}>
        <Fabric subject={subject2} />
      </group>
      <IdentityNode position={subject3} />

      <EffectComposer multisampling={4} enableNormalPass={false}>
        <Bloom mipmapBlur luminanceThreshold={0.72} luminanceSmoothing={0.2} intensity={0.85} />
        <ChromaticAberration blendFunction={BlendFunction.NORMAL} offset={new THREE.Vector2(0.0011, 0.0007)} radialModulation modulationOffset={0.35} />
        <Vignette eskil={false} offset={0.25} darkness={0.75} />
      </EffectComposer>
    </>
  );
}
