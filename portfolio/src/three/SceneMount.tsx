import { Suspense, useEffect, useMemo, useRef, useState, type ComponentType } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import type { SceneProps } from './shared';
import { reducedMotion } from './shared';

const loaders: Record<string, () => Promise<{ default: ComponentType<SceneProps> }>> = {
  hero: () => import('./HeroScene'),
  lab: () => import('./LabScene'),
  tunnel: () => import('./TunnelScene'),
  city: () => import('./CityScene'),
  glass: () => import('./GlassScene'),
};

type Props = { scene: keyof typeof loaders; variant?: string; eager?: boolean; poster: string; alt: string };

const params = typeof window !== 'undefined' ? new URLSearchParams(location.search) : null;
const forcePoster = params?.has('poster') ?? false;
const noFallback = params?.has('nofallback') ?? false;

function hasWebGL2() {
  try {
    return !!document.createElement('canvas').getContext('webgl2');
  } catch {
    return false;
  }
}

/** Fires once after the first real frame, so the loader reflects actual GPU work. */
function FirstFrame({ onReady }: { onReady: () => void }) {
  const fired = useRef(0);
  useFrame(() => {
    fired.current++;
    if (fired.current === 2) onReady();
  });
  return null;
}

/**
 * FPS guard: after a 2s warm-up, if the average FPS of 2s windows stays < 30
 * it first drops DPR to 1, then (if still slow) swaps to the poster.
 */
function FpsGuard({ onFallback }: { onFallback: () => void }) {
  const setDpr = useThree((s) => s.setDpr);
  const st = useRef({ t: 0, frames: 0, warm: 0, bad: 0, stage: 0 });
  useFrame((_, dt) => {
    if (noFallback) return;
    const s = st.current;
    if (dt > 0.5) return; // tab was paused / scene was off-screen
    if (s.warm < 2) {
      s.warm += dt;
      return;
    }
    s.t += dt;
    s.frames++;
    if (s.t >= 2) {
      const fps = s.frames / s.t;
      s.t = 0;
      s.frames = 0;
      s.bad = fps < 30 ? s.bad + 1 : 0;
      if (s.bad >= 2) {
        s.bad = 0;
        if (s.stage === 0) {
          s.stage = 1;
          setDpr(1);
        } else onFallback();
      }
    }
  });
  return null;
}

export default function SceneMount({ scene, variant, eager, poster, alt }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const [section, setSection] = useState<HTMLElement | null>(null);
  const [near, setNear] = useState(!!eager);
  const [visible, setVisible] = useState(!!eager);
  const [pageVisible, setPageVisible] = useState(true);
  const [mode, setMode] = useState<'3d' | 'poster'>('3d');
  const [ready, setReady] = useState(false);
  const [Scene, setScene] = useState<ComponentType<SceneProps> | null>(null);
  const reduce = useMemo(() => reducedMotion(), []);

  useEffect(() => {
    const el = host.current!;
    const sec = el.closest('section') as HTMLElement;
    setSection(sec);
    if (forcePoster || !hasWebGL2()) {
      setMode('poster');
      window.dispatchEvent(new CustomEvent('scene-ready', { detail: { scene, poster: true } }));
      return;
    }
    const nearIO = new IntersectionObserver(([e]) => setNear(e.isIntersecting), { rootMargin: '100% 0px 100% 0px' });
    const visIO = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { rootMargin: '0px' });
    nearIO.observe(sec);
    visIO.observe(sec);
    const onVis = () => setPageVisible(!document.hidden);
    document.addEventListener('visibilitychange', onVis);
    return () => {
      nearIO.disconnect();
      visIO.disconnect();
      document.removeEventListener('visibilitychange', onVis);
    };
  }, [scene]);

  useEffect(() => {
    if (!near || mode !== '3d' || Scene) return;
    let alive = true;
    loaders[scene]().then((m) => alive && setScene(() => m.default));
    return () => {
      alive = false;
    };
  }, [near, mode, scene, Scene]);

  useEffect(() => {
    if (!near) setReady(false);
  }, [near]);

  const mobile = typeof window !== 'undefined' && window.matchMedia('(max-width: 800px)').matches;
  const frameloop = reduce ? 'demand' : visible && pageVisible ? 'always' : 'never';

  return (
    <div ref={host} className={`scene-mount${ready || mode === 'poster' ? ' ready' : ''}`} role="img" aria-label={alt}>
      {mode === 'poster' ? (
        <img className="poster" src={mobile ? poster.replace('.webp', '-m.webp') : poster} alt="" loading="lazy" decoding="async" onError={(e) => ((e.target as HTMLImageElement).style.display = 'none')} />
      ) : (
        near &&
        Scene &&
        section && (
          <Canvas
            frameloop={frameloop}
            dpr={[1, mobile ? 1.5 : 1.75]}
            gl={{ antialias: false, powerPreference: 'high-performance', alpha: false, stencil: false }}
            shadows="soft"
            camera={{ fov: 40, near: 0.1, far: 200, position: [0, 1, 10] }}
            onCreated={({ gl }) => gl.setClearColor('#05070b')}
          >
            <Suspense fallback={null}>
              <Scene section={section} variant={variant} />
              <FirstFrame
                onReady={() => {
                  setReady(true);
                  window.dispatchEvent(new CustomEvent('scene-ready', { detail: { scene } }));
                }}
              />
            </Suspense>
            {!reduce && <FpsGuard onFallback={() => setMode('poster')} />}
          </Canvas>
        )
      )}
    </div>
  );
}
