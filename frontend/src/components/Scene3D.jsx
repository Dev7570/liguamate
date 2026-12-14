import { Component, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { EffectComposer, Bloom } from '@react-three/postprocessing';
import * as THREE from 'three';

const PALETTE = {
  navyStart: '#0B1120',
  navyEnd: '#111B3A',
  blue: '#2563EB',
  cyan: '#06B6D4',
  purple: '#7C3AED',
  ice: '#93C5FD',
};

function seededRandom(seed) {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

class PostProcessingBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return null;
    }
    return this.props.children;
  }
}

function NavyGradientBackdrop() {
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        depthWrite: false,
        depthTest: false,
        uniforms: {
          uColorTop: { value: new THREE.Color(PALETTE.navyStart) },
          uColorBottom: { value: new THREE.Color(PALETTE.navyEnd) },
          uAccentBlue: { value: new THREE.Color(PALETTE.blue) },
          uAccentPurple: { value: new THREE.Color(PALETTE.purple) },
        },
        vertexShader: `
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = vec4(position.xy, 0.9999, 1.0);
          }
        `,
        fragmentShader: `
          uniform vec3 uColorTop;
          uniform vec3 uColorBottom;
          uniform vec3 uAccentBlue;
          uniform vec3 uAccentPurple;
          varying vec2 vUv;
          void main() {
            float mixFactor = smoothstep(0.0, 1.0, 1.0 - vUv.y * 0.85 + vUv.x * 0.25);
            vec3 base = mix(uColorTop, uColorBottom, clamp(mixFactor, 0.0, 1.0));
            float blueGlow = exp(-distance(vUv, vec2(0.28, 0.52)) * 3.4) * 0.14;
            float purpleGlow = exp(-distance(vUv, vec2(0.78, 0.25)) * 3.8) * 0.10;
            vec3 color = base + uAccentBlue * blueGlow + uAccentPurple * purpleGlow;
            gl_FragColor = vec4(color, 1.0);
          }
        `,
      }),
    []
  );

  useEffect(() => () => material.dispose(), [material]);

  return (
    <mesh renderOrder={-10} frustumCulled={false}>
      <planeGeometry args={[2, 2]} />
      <primitive object={material} attach="material" />
    </mesh>
  );
}

function ParticleOrbitRing({ count, radius, thickness, tilt, speed, reverse, reducedMotion }) {
  const ringRef = useRef(null);

  const geometry = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const blueColor = new THREE.Color(PALETTE.blue);
    const cyanColor = new THREE.Color(PALETTE.cyan);
    const tempColor = new THREE.Color();

    for (let i = 0; i < count; i++) {
      const t = i / count;
      const angle = t * Math.PI * 2;
      const rOffset = (seededRandom(i * 3 + 1) - 0.5) * thickness;
      const yOffset = (seededRandom(i * 3 + 2) - 0.5) * thickness * 0.45;
      const r = radius + rOffset;

      positions[i * 3] = Math.cos(angle) * r;
      positions[i * 3 + 1] = yOffset;
      positions[i * 3 + 2] = Math.sin(angle) * r;

      const gradientMix = 0.5 + 0.5 * Math.sin(angle * 2.0);
      tempColor.lerpColors(blueColor, cyanColor, gradientMix);
      colors[i * 3] = tempColor.r;
      colors[i * 3 + 1] = tempColor.g;
      colors[i * 3 + 2] = tempColor.b;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    return geo;
  }, [count, radius, thickness]);

  useEffect(() => () => geometry.dispose(), [geometry]);

  useFrame((_, delta) => {
    if (reducedMotion || !ringRef.current) return;
    const safeDelta = Math.min(delta, 0.05);
    ringRef.current.rotation.y += safeDelta * speed * (reverse ? -1 : 1);
  });

  return (
    <group rotation={tilt}>
      <group ref={ringRef}>
        <points geometry={geometry}>
          <pointsMaterial
            size={0.045}
            vertexColors
            transparent
            opacity={0.92}
            sizeAttenuation
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </points>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[radius, 0.007, 12, 96]} />
          <meshBasicMaterial
            color={reverse ? PALETTE.cyan : PALETTE.blue}
            transparent
            opacity={0.35}
          />
        </mesh>
      </group>
    </group>
  );
}

function LanguageGlobe({ isMobile, reducedMotion, ambient = false }) {
  const globeGroupRef = useRef(null);
  const wireframeRef = useRef(null);
  const innerShellRef = useRef(null);
  const timeRef = useRef(0);

  const basePosition = useMemo(() => {
    if (ambient) {
      return isMobile ? [0, 0.9, -2.4] : [1.85, 0.05, -1.7];
    }
    return isMobile ? [0, 1.35, -1.6] : [-2.05, 0.05, 0];
  }, [isMobile, ambient]);
  const scale = isMobile ? (ambient ? 0.52 : 0.62) : ambient ? 0.88 : 1.0;

  useFrame((_, delta) => {
    if (!globeGroupRef.current) return;
    if (reducedMotion) {
      globeGroupRef.current.position.set(basePosition[0], basePosition[1], basePosition[2]);
      return;
    }
    const safeDelta = Math.min(delta, 0.05);
    timeRef.current += safeDelta;
    const elapsed = timeRef.current;
    globeGroupRef.current.position.x = basePosition[0] + Math.sin(elapsed * 0.35) * 0.08;
    globeGroupRef.current.position.y = basePosition[1] + Math.sin(elapsed * 0.65) * 0.16;
    globeGroupRef.current.position.z = basePosition[2];

    if (wireframeRef.current) {
      wireframeRef.current.rotation.y += safeDelta * (ambient ? 0.1 : 0.16);
      wireframeRef.current.rotation.x = Math.sin(elapsed * 0.25) * 0.12;
    }
    if (innerShellRef.current) {
      innerShellRef.current.rotation.y -= safeDelta * 0.08;
    }
  });

  return (
    <group ref={globeGroupRef} position={basePosition} scale={scale}>
      {/* Soft inner core glow */}
      <mesh>
        <sphereGeometry args={[0.62, 18, 18]} />
        <meshBasicMaterial color={PALETTE.cyan} transparent opacity={ambient ? 0.12 : 0.18} />
      </mesh>

      {/* Translucent glass sphere */}
      <mesh ref={innerShellRef}>
        <sphereGeometry args={[1.18, 28, 28]} />
        <meshStandardMaterial
          color="#162B5C"
          emissive={PALETTE.blue}
          emissiveIntensity={ambient ? 0.18 : 0.28}
          transparent
          opacity={ambient ? 0.24 : 0.42}
          roughness={0.2}
          metalness={0.3}
        />
      </mesh>

      {/* Outer language/world wireframe mesh */}
      <group ref={wireframeRef}>
        <mesh>
          <icosahedronGeometry args={[1.28, 2]} />
          <meshStandardMaterial
            color={PALETTE.cyan}
            emissive={PALETTE.blue}
            emissiveIntensity={ambient ? 0.65 : 1.1}
            wireframe
            transparent
            opacity={ambient ? 0.32 : 0.62}
            toneMapped={false}
          />
        </mesh>
        <mesh>
          <sphereGeometry args={[1.23, 18, 12]} />
          <meshBasicMaterial
            color={PALETTE.cyan}
            wireframe
            transparent
            opacity={ambient ? 0.14 : 0.24}
          />
        </mesh>
      </group>

      {/* Glowing blue-cyan particle rings orbiting the globe */}
      <ParticleOrbitRing
        count={isMobile ? 90 : ambient ? 150 : 230}
        radius={1.82}
        thickness={0.24}
        tilt={[0.42, 0.2, 0.25]}
        speed={ambient ? 0.14 : 0.22}
        reverse={false}
        reducedMotion={reducedMotion}
      />
      <ParticleOrbitRing
        count={isMobile ? 75 : ambient ? 120 : 185}
        radius={2.16}
        thickness={0.28}
        tilt={[-0.55, 0.15, -0.35]}
        speed={ambient ? 0.1 : 0.16}
        reverse
        reducedMotion={reducedMotion}
      />
    </group>
  );
}

function createSpeechBubbleGeometry() {
  const w = 0.28;
  const h = 0.2;
  const r = 0.055;
  const shape = new THREE.Shape();

  shape.moveTo(-w / 2 + r, -h / 2);
  // Bottom edge with speech tail on bottom-left
  shape.lineTo(-w / 2 + r + 0.02, -h / 2);
  shape.lineTo(-w / 2 + 0.015, -h / 2 - 0.065);
  shape.lineTo(-w / 2 + r + 0.075, -h / 2);
  shape.lineTo(w / 2 - r, -h / 2);
  shape.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r);
  shape.lineTo(w / 2, h / 2 - r);
  shape.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2);
  shape.lineTo(-w / 2 + r, h / 2);
  shape.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r);
  shape.lineTo(-w / 2, -h / 2 + r);
  shape.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.035,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.012,
    bevelSegments: 1,
    curveSegments: 3,
  });
  geo.center();
  return geo;
}

function SpeechBubbleField({ count, reducedMotion }) {
  const instancedRef = useRef(null);
  const timeRef = useRef(0);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const bubbleGeometry = useMemo(() => createSpeechBubbleGeometry(), []);

  const bubbles = useMemo(() => {
    const items = [];
    const paletteColors = [PALETTE.cyan, PALETTE.blue, PALETTE.purple, PALETTE.ice];
    for (let i = 0; i < count; i++) {
      items.push({
        basePos: [
          (seededRandom(i * 7 + 11) - 0.5) * 13.5,
          (seededRandom(i * 7 + 12) - 0.5) * 7.8,
          -4.5 + seededRandom(i * 7 + 13) * 5.0,
        ],
        floatSpeed: 0.35 + seededRandom(i * 7 + 15) * 0.45,
        floatAmp: 0.14 + seededRandom(i * 7 + 16) * 0.24,
        phase: seededRandom(i * 7 + 17) * Math.PI * 2,
        scale: 0.52 + seededRandom(i * 7 + 18) * 0.68,
        color: new THREE.Color(paletteColors[i % paletteColors.length]),
      });
    }
    return items;
  }, [count]);

  useEffect(() => () => bubbleGeometry.dispose(), [bubbleGeometry]);

  useEffect(() => {
    const mesh = instancedRef.current;
    if (!mesh) return;
    for (let i = 0; i < bubbles.length; i++) {
      const cfg = bubbles[i];
      dummy.position.set(cfg.basePos[0], cfg.basePos[1], cfg.basePos[2]);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.setScalar(cfg.scale);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
      mesh.setColorAt(i, cfg.color);
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [bubbles, dummy]);

  useFrame((_, delta) => {
    const mesh = instancedRef.current;
    if (reducedMotion || !mesh) return;
    timeRef.current += Math.min(delta, 0.05);
    const elapsed = timeRef.current;
    for (let i = 0; i < bubbles.length; i++) {
      const cfg = bubbles[i];
      dummy.position.set(
        cfg.basePos[0] + Math.cos(elapsed * cfg.floatSpeed * 0.7 + cfg.phase) * (cfg.floatAmp * 0.6),
        cfg.basePos[1] + Math.sin(elapsed * cfg.floatSpeed + cfg.phase) * cfg.floatAmp,
        cfg.basePos[2]
      );
      dummy.rotation.set(
        0,
        Math.sin(elapsed * 0.3 + cfg.phase) * 0.45,
        Math.cos(elapsed * 0.25 + cfg.phase) * 0.16
      );
      dummy.scale.setScalar(cfg.scale);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={instancedRef} args={[bubbleGeometry, null, count]}>
      <meshStandardMaterial
        color="#FFFFFF"
        emissive={PALETTE.blue}
        emissiveIntensity={0.45}
        transparent
        opacity={0.42}
        roughness={0.25}
        metalness={0.15}
      />
    </instancedMesh>
  );
}

function AmbientParticles({ count, reducedMotion }) {
  const pointsRef = useRef(null);
  const timeRef = useRef(0);

  const geometry = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const cBlue = new THREE.Color(PALETTE.blue);
    const cCyan = new THREE.Color(PALETTE.cyan);
    const cPurple = new THREE.Color(PALETTE.purple);
    const cWhite = new THREE.Color('#E0F2FE');
    const choices = [cBlue, cCyan, cPurple, cWhite];

    for (let i = 0; i < count; i++) {
      positions[i * 3] = (seededRandom(i * 5 + 31) - 0.5) * 16;
      positions[i * 3 + 1] = (seededRandom(i * 5 + 32) - 0.5) * 10;
      positions[i * 3 + 2] = -6 + seededRandom(i * 5 + 33) * 8.5;

      const c = choices[i % choices.length];
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    return geo;
  }, [count]);

  useEffect(() => () => geometry.dispose(), [geometry]);

  useFrame((_, delta) => {
    if (reducedMotion || !pointsRef.current) return;
    const safeDelta = Math.min(delta, 0.05);
    timeRef.current += safeDelta;
    pointsRef.current.rotation.y += safeDelta * 0.018;
    pointsRef.current.position.y = Math.sin(timeRef.current * 0.25) * 0.14;
  });

  return (
    <points ref={pointsRef} geometry={geometry}>
      <pointsMaterial
        size={0.048}
        vertexColors
        transparent
        opacity={0.78}
        sizeAttenuation
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

function GlowingOrbs({ reducedMotion }) {
  const groupRef = useRef(null);
  const timeRef = useRef(0);

  const orbs = useMemo(
    () => [
      { pos: [-4.1, 1.9, -2.5], radius: 0.26, color: PALETTE.cyan, speed: 0.5, phase: 0.2 },
      { pos: [-0.8, -2.1, -1.8], radius: 0.2, color: PALETTE.blue, speed: 0.65, phase: 1.5 },
      { pos: [3.2, 2.3, -3.2], radius: 0.28, color: PALETTE.purple, speed: 0.42, phase: 2.8 },
      { pos: [4.2, -1.7, -2.8], radius: 0.22, color: PALETTE.cyan, speed: 0.55, phase: 4.1 },
    ],
    []
  );

  useFrame((_, delta) => {
    if (reducedMotion || !groupRef.current) return;
    timeRef.current += Math.min(delta, 0.05);
    const elapsed = timeRef.current;
    const children = groupRef.current.children;
    for (let i = 0; i < children.length; i++) {
      const cfg = orbs[i];
      if (!cfg) continue;
      children[i].position.y = cfg.pos[1] + Math.sin(elapsed * cfg.speed + cfg.phase) * 0.35;
      children[i].position.x = cfg.pos[0] + Math.cos(elapsed * cfg.speed * 0.75 + cfg.phase) * 0.22;
    }
  });

  return (
    <group ref={groupRef}>
      {orbs.map((orb, i) => (
        <group key={i} position={orb.pos}>
          <mesh>
            <sphereGeometry args={[orb.radius, 20, 20]} />
            <meshStandardMaterial
              color={orb.color}
              emissive={orb.color}
              emissiveIntensity={2.1}
              toneMapped={false}
            />
          </mesh>
          <mesh>
            <sphereGeometry args={[orb.radius * 2.2, 16, 16]} />
            <meshBasicMaterial
              color={orb.color}
              transparent
              opacity={0.14}
              depthWrite={false}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function CameraParallaxRig({ pointerRef, reducedMotion }) {
  const { camera } = useThree();
  const baseTarget = useMemo(() => new THREE.Vector3(0, 0, 0), []);

  useFrame((_, delta) => {
    if (reducedMotion) {
      camera.position.set(0, 0, 6.2);
      camera.lookAt(baseTarget);
      return;
    }
    const alpha = 1 - Math.exp(-4.5 * Math.min(delta, 0.1));
    const targetX = pointerRef.current.x * 0.48;
    const targetY = pointerRef.current.y * 0.3;
    camera.position.x = THREE.MathUtils.lerp(camera.position.x, targetX, alpha);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, targetY, alpha);
    camera.position.z = 6.2;
    camera.lookAt(baseTarget);
  });

  return null;
}

export default function Scene3D({ contained = false, variant = 'hero' }) {
  const ambient = variant === 'ambient';
  const [isMobile, setIsMobile] = useState(
    () => (typeof window !== 'undefined' ? window.innerWidth < 768 : false)
  );
  const [reducedMotion, setReducedMotion] = useState(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
  const [inView, setInView] = useState(true);
  const [isScrolling, setIsScrolling] = useState(false);
  const containerRef = useRef(null);
  const pointerRef = useRef({ x: 0, y: 0 });
  const inViewRef = useRef(true);
  const scrollingRef = useRef(false);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        const visible = Boolean(entry?.isIntersecting);
        inViewRef.current = visible;
        setInView(visible);
      },
      { threshold: 0.01 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    let scrollTimer = null;
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };

    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleMotionChange = (e) => {
      setReducedMotion(e.matches);
    };

    const handleMouseMove = (e) => {
      if (mediaQuery.matches || !inViewRef.current || scrollingRef.current) return;
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = -(e.clientY / window.innerHeight) * 2 + 1;
      pointerRef.current.x = nx;
      pointerRef.current.y = ny;
    };

    const handleScroll = () => {
      if (!inViewRef.current) return;
      if (!scrollingRef.current) {
        scrollingRef.current = true;
        setIsScrolling(true);
      }
      if (scrollTimer) clearTimeout(scrollTimer);
      scrollTimer = setTimeout(() => {
        scrollingRef.current = false;
        setIsScrolling(false);
      }, 140);
    };

    window.addEventListener('resize', handleResize);
    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('scroll', handleScroll, { passive: true });
    mediaQuery.addEventListener('change', handleMotionChange);

    return () => {
      if (scrollTimer) clearTimeout(scrollTimer);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('scroll', handleScroll);
      mediaQuery.removeEventListener('change', handleMotionChange);
    };
  }, []);

  const particleCount = ambient ? (isMobile ? 55 : 110) : isMobile ? 90 : 180;
  const bubbleCount = ambient ? (isMobile ? 6 : 12) : isMobile ? 10 : 22;
  const activeLoop = !reducedMotion && inView && !isScrolling;

  return (
    <div
      ref={containerRef}
      className={`${
        contained ? 'absolute' : 'fixed'
      } pointer-events-none inset-0 z-0 overflow-hidden bg-gradient-to-br from-[#0B1120] via-[#0E162D] to-[#111B3A]`}
      aria-hidden="true"
    >
      <Canvas
        frameloop={activeLoop ? 'always' : 'demand'}
        dpr={ambient ? [1, 1.15] : [1, 1.25]}
        camera={{ position: [0, 0, 6.2], fov: 46 }}
        gl={{ antialias: !ambient, powerPreference: 'high-performance' }}
      >
        <color attach="background" args={[PALETTE.navyStart]} />
        <NavyGradientBackdrop />

        <ambientLight intensity={ambient ? 0.38 : 0.45} />
        <directionalLight position={[6, 8, 5]} intensity={0.85} color="#E0F2FE" />
        <pointLight position={[-3, 1.5, 2]} intensity={ambient ? 1.2 : 1.8} color={PALETTE.cyan} distance={10} />
        <pointLight position={[3, -2, 2]} intensity={ambient ? 0.9 : 1.1} color={PALETTE.purple} distance={10} />

        <Suspense fallback={null}>
          <LanguageGlobe isMobile={isMobile} reducedMotion={reducedMotion} ambient={ambient} />
          <AmbientParticles count={particleCount} reducedMotion={reducedMotion} />
          <SpeechBubbleField count={bubbleCount} reducedMotion={reducedMotion} />
          <GlowingOrbs reducedMotion={reducedMotion} />
          <CameraParallaxRig pointerRef={pointerRef} reducedMotion={reducedMotion} />

          {!ambient && (
            <PostProcessingBoundary>
              <EffectComposer multisampling={0}>
                <Bloom
                  mipmapBlur
                  levels={3}
                  luminanceThreshold={0.85}
                  luminanceSmoothing={0.45}
                  intensity={0.75}
                />
              </EffectComposer>
            </PostProcessingBoundary>
          )}
        </Suspense>
      </Canvas>
    </div>
  );
}
