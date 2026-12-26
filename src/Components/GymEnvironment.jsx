
import { Component, Suspense, useEffect, useMemo, useState } from "react";
import {
  ContactShadows,
  Html,
  Text,
  useGLTF,
  useProgress,
} from "@react-three/drei";
import * as THREE from "three";

const GOLD = "#bd985b";
const BLACK = "#08090b";

/* =========================================
   LOADING SCREEN
========================================= */

function SceneLoadingOverlay() {
  const { active, progress, errors } = useProgress();
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (!active && progress >= 100) setLoaded(true);
  }, [active, progress]);

  return (
    <Html fullscreen zIndexRange={[100, 0]}>
      <div
        style={{
          position: "absolute",
          top: 18,
          left: "50%",
          transform: "translateX(-50%)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          minWidth: 190,
          padding: "12px 18px",
          background: "rgba(8, 9, 11, 0.82)",
          border: "1px solid rgba(189, 152, 91, 0.45)",
          borderRadius: 4,
          color: "#e8d3ad",
          opacity: loaded ? 0 : 1,
          visibility: loaded ? "hidden" : "visible",
          transition: "opacity 0.7s ease, visibility 0.7s ease",
          pointerEvents: "none",
          fontFamily: "Arial, sans-serif",
          backdropFilter: "blur(8px)",
        }}
      >
        <div style={{ fontSize: 10, letterSpacing: 3, color: GOLD }}>
          ELITE FITNESS CLUB
        </div>

        <div style={{ fontSize: 10, letterSpacing: 2, marginTop: 7 }}>
          LOADING 3D EQUIPMENT · {Math.round(progress)}%
        </div>

        <div
          style={{
            width: "100%",
            height: 2,
            marginTop: 9,
            background: "#29251e",
          }}
        >
          <div
            style={{
              width: `${Math.min(progress, 100)}%`,
              height: "100%",
              background: GOLD,
              transition: "width 0.25s ease",
            }}
          />
        </div>

        {errors.length > 0 && (
          <div style={{ marginTop: 6, fontSize: 9, color: "#e2a18d" }}>
            Some equipment could not be loaded.
          </div>
        )}
      </div>
    </Html>
  );
}

/* =========================================
   ERROR HANDLING
========================================= */

function SceneErrorMessage() {
  return (
    <Html center>
      <div
        style={{
          width: 280,
          padding: 22,
          background: "#111214",
          border: `1px solid ${GOLD}`,
          color: "#e8d3ad",
          textAlign: "center",
          fontFamily: "Arial, sans-serif",
        }}
      >
        <div style={{ letterSpacing: 3, marginBottom: 12 }}>
          SCENE LOADING ERROR
        </div>

        <div style={{ fontSize: 12, color: "#aaa", lineHeight: 1.6 }}>
          A 3D model could not be loaded. Check public/models and the browser
          console.
        </div>
      </div>
    </Html>
  );
}

class SceneErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    console.error("ELITE gym scene error:", error, errorInfo);
  }

  render() {
    return this.state.hasError ? (
      <SceneErrorMessage />
    ) : (
      this.props.children
    );
  }
}

/* =========================================
   EQUIPMENT MATERIALS
========================================= */

function improveMaterial(original) {
  const material = original.clone();

  if ("roughness" in material) {
    material.roughness = Math.max(material.roughness ?? 0.5, 0.42);
  }

  if ("metalness" in material) {
    material.metalness = Math.min(material.metalness ?? 0.3, 0.6);
  }

  if ("envMapIntensity" in material) {
    material.envMapIntensity = 0.45;
  }

  material.needsUpdate = true;
  return material;
}

/* =========================================
   GLB EQUIPMENT LOADER
========================================= */

function Equipment({ file, position, maxDimension, rotation = 0 }) {
  const { scene } = useGLTF(`/models/${file}`);

  const model = useMemo(() => {
    const object = scene.clone(true);
    object.updateMatrixWorld(true);

    const bounds = new THREE.Box3().setFromObject(object);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();

    bounds.getSize(size);
    bounds.getCenter(center);

    const largest = Math.max(size.x, size.y, size.z, 0.001);
    const scale = maxDimension / largest;

    object.scale.setScalar(scale);
    object.position.set(
      -center.x * scale,
      -bounds.min.y * scale,
      -center.z * scale
    );

    object.updateMatrixWorld(true);

    object.traverse((child) => {
      if (!child.isMesh) return;

      child.castShadow = true;
      child.receiveShadow = true;

      if (Array.isArray(child.material)) {
        child.material = child.material.map(improveMaterial);
      } else if (child.material) {
        child.material = improveMaterial(child.material);
      }
    });

    return object;
  }, [scene, maxDimension]);

  return (
    <group position={position} rotation={[0, rotation, 0]}>
      <primitive object={model} dispose={null} />
    </group>
  );
}

/* Each model loads independently */

function EquipmentSlot(props) {
  return (
    <Suspense fallback={null}>
      <Equipment {...props} />
    </Suspense>
  );
}

/* =========================================
   GOLD DETAILS
========================================= */

function GoldBar({ position, size }) {
  return (
    <mesh position={position}>
      <boxGeometry args={size} />
      <meshStandardMaterial
        color={GOLD}
        metalness={0.75}
        roughness={0.32}
      />
    </mesh>
  );
}

function LinearLight({ position, length = 6 }) {
  return (
    <mesh position={position}>
      <boxGeometry args={[length, 0.035, 0.06]} />
      <meshStandardMaterial
        color="#e7c994"
        emissive="#c18c4b"
        emissiveIntensity={0.65}
        roughness={0.4}
      />
    </mesh>
  );
}

/* =========================================
   FEATURE WALL
========================================= */

function RearFeatureWall() {
  return (
    <group position={[0, 0, -8.72]}>
      <mesh position={[0, 4.4, -0.12]}>
        <boxGeometry args={[21, 8.8, 0.3]} />
        <meshStandardMaterial color="#101113" roughness={0.38} />
      </mesh>

      <mesh position={[0, 4.35, 0.12]}>
        <boxGeometry args={[10.5, 7.2, 0.18]} />
        <meshStandardMaterial
          color="#1b1b1d"
          roughness={0.3}
          metalness={0.25}
        />
      </mesh>

      <mesh position={[0, 4.35, 0.23]}>
        <boxGeometry args={[9.9, 6.8, 0.035]} />
        <meshStandardMaterial color="#0b0c0e" roughness={0.3} />
      </mesh>

      {Array.from({ length: 19 }, (_, i) => -9 + i)
        .filter((x) => Math.abs(x) > 5.5)
        .map((x) => (
          <mesh key={x} position={[x, 4.2, 0.13]}>
            <boxGeometry args={[0.075, 7.9, 0.16]} />
            <meshStandardMaterial color="#725337" roughness={0.5} />
          </mesh>
        ))}

      {[-5.4, 5.4].map((x) => (
        <GoldBar
          key={x}
          position={[x, 4.35, 0.3]}
          size={[0.055, 7.2, 0.06]}
        />
      ))}

      <mesh position={[0, 7.65, 0.32]}>
        <boxGeometry args={[9.6, 0.035, 0.08]} />
        <meshStandardMaterial
          color="#e6c58e"
          emissive="#c18c4b"
          emissiveIntensity={0.9}
        />
      </mesh>

      <group position={[0, 4.55, 0.48]}>
        <mesh>
          <boxGeometry args={[6.8, 2.1, 0.12]} />
          <meshStandardMaterial
            color="#070809"
            metalness={0.45}
            roughness={0.28}
          />
        </mesh>

        <GoldBar
          position={[0, 1.04, 0.08]}
          size={[6.8, 0.025, 0.035]}
        />

        <GoldBar
          position={[0, -1.04, 0.08]}
          size={[6.8, 0.025, 0.035]}
        />

        <Text
          position={[0, 0.2, 0.12]}
          fontSize={0.85}
          letterSpacing={0.2}
          anchorX="center"
          anchorY="middle"
          color="#d6b47b"
        >
          ELITE
        </Text>

        <Text
          position={[0, -0.52, 0.12]}
          fontSize={0.19}
          letterSpacing={0.35}
          anchorX="center"
          anchorY="middle"
          color="#e8e3da"
        >
          FITNESS CLUB
        </Text>
      </group>

      {[-8.8, 8.8].map((x) => (
        <group key={x}>
          <mesh position={[x, 4.3, 0.3]}>
            <boxGeometry args={[0.045, 5.8, 0.06]} />
            <meshStandardMaterial
              color="#d5b477"
              emissive={GOLD}
              emissiveIntensity={0.8}
            />
          </mesh>

          <pointLight
            position={[x, 4.2, 0.65]}
            color="#c99a5c"
            intensity={0.8}
            distance={5}
          />
        </group>
      ))}

      <pointLight
        position={[0, 5.5, 0.8]}
        color="#d2a96b"
        intensity={1.3}
        distance={9}
      />
    </group>
  );
}

/* =========================================
   SIDE WALLS
========================================= */

function SideWall({ side }) {
  const direction = side === "left" ? 1 : -1;

  return (
    <group position={[direction * 10.5, 0, 0]}>
      <mesh position={[0, 4, 0]}>
        <boxGeometry args={[0.4, 8, 18]} />
        <meshStandardMaterial color="#090a0c" roughness={0.9} />
      </mesh>

      {[-6, -2, 2, 6].map((z) => (
        <group
          key={`${side}-${z}`}
          position={[-direction * 0.23, 4, z]}
        >
          <mesh>
            <boxGeometry args={[0.1, 6.7, 2.8]} />
            <meshStandardMaterial color="#151619" roughness={0.8} />
          </mesh>

          {[-1.2, -0.8, -0.4, 0, 0.4, 0.8, 1.2].map((rib) => (
            <mesh
              key={`${z}-${rib}`}
              position={[direction * 0.07, 0, rib]}
            >
              <boxGeometry args={[0.035, 6.3, 0.035]} />
              <meshStandardMaterial color="#39332a" roughness={0.55} />
            </mesh>
          ))}

          <GoldBar
            position={[direction * 0.075, 0, -1.43]}
            size={[0.045, 6.8, 0.04]}
          />

          <GoldBar
            position={[direction * 0.075, 0, 1.43]}
            size={[0.045, 6.8, 0.04]}
          />
        </group>
      ))}

      {[-5, 0, 5].map((z) => (
        <mesh
          key={`${side}-light-${z}`}
          position={[-direction * 0.32, 5.5, z]}
        >
          <boxGeometry args={[0.08, 1.35, 0.16]} />
          <meshStandardMaterial
            color="#d9bb8a"
            emissive="#a8793e"
            emissiveIntensity={0.65}
          />
        </mesh>
      ))}
    </group>
  );
}

/* =========================================
   CEILING
========================================= */

function CeilingStructure() {
  return (
    <group>
      <mesh position={[0, 8.7, 0]}>
        <boxGeometry args={[21, 0.3, 18]} />
        <meshStandardMaterial color="#0c0d0f" roughness={0.9} />
      </mesh>

      {[-7, -3, 1, 5].map((z) => (
        <mesh key={z} position={[0, 8.42, z]}>
          <boxGeometry args={[21, 0.2, 0.22]} />
          <meshStandardMaterial color="#252629" roughness={0.6} />
        </mesh>
      ))}

      <LinearLight position={[-4, 8.22, -5]} length={7} />
      <LinearLight position={[4, 8.22, -5]} length={7} />
      <LinearLight position={[-4, 8.22, 0]} length={7} />
      <LinearLight position={[4, 8.22, 0]} length={7} />
      <LinearLight position={[0, 8.22, 5]} length={9} />
    </group>
  );
}

/* =========================================
   TRAINING PLATFORM
========================================= */

function TrainingPlatform({
  position,
  size = [4.5, 0.1, 3.5],
}) {
  const [width, height, depth] = size;

  return (
    <group position={position}>
      <mesh position={[0, height / 2, 0]} receiveShadow>
        <boxGeometry args={[width, height, depth]} />
        <meshStandardMaterial color="#151619" roughness={0.95} />
      </mesh>

      <GoldBar
        position={[0, height + 0.015, -depth / 2]}
        size={[width, 0.025, 0.035]}
      />

      <GoldBar
        position={[0, height + 0.015, depth / 2]}
        size={[width, 0.025, 0.035]}
      />

      <GoldBar
        position={[-width / 2, height + 0.015, 0]}
        size={[0.035, 0.025, depth]}
      />

      <GoldBar
        position={[width / 2, height + 0.015, 0]}
        size={[0.035, 0.025, depth]}
      />
    </group>
  );
}

/* =========================================
   GLASS PARTITIONS
========================================= */

function GlassPartition({ position }) {
  return (
    <group position={position}>
      <mesh>
        <boxGeometry args={[0.09, 4.2, 3.2]} />
        <meshPhysicalMaterial
          color="#7e8991"
          transparent
          opacity={0.12}
          roughness={0.18}
          metalness={0.3}
          depthWrite={false}
        />
      </mesh>

      <GoldBar position={[0, 0, -1.6]} size={[0.1, 4.3, 0.055]} />
      <GoldBar position={[0, 0, 1.6]} size={[0.1, 4.3, 0.055]} />
      <GoldBar position={[0, 2.1, 0]} size={[0.1, 0.055, 3.25]} />
    </group>
  );
}

/* =========================================
   DARK FLOOR DETAIL
========================================= */

function FloorLines() {
  const lines = [];

  for (let x = -9; x <= 9; x += 3) {
    lines.push(
      <mesh
        key={`floor-x-${x}`}
        position={[x, -0.065, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <planeGeometry args={[0.012, 16]} />
        <meshBasicMaterial color="#191a1c" />
      </mesh>
    );
  }

  for (let z = -7; z <= 7; z += 3) {
    lines.push(
      <mesh
        key={`floor-z-${z}`}
        position={[0, -0.065, z]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <planeGeometry args={[20, 0.012]} />
        <meshBasicMaterial color="#191a1c" />
      </mesh>
    );
  }

  return <group>{lines}</group>;
}

/* =========================================
   EQUIPMENT LAYOUT
========================================= */

function EquipmentLayout() {
  return (
    <>
      {/* STRENGTH ZONE */}

      <TrainingPlatform
        position={[-6.8, 0, -4.6]}
        size={[4.8, 0.12, 4.2]}
      />

      <EquipmentSlot
        file="power-rack-new.glb"
        position={[-6.8, 0.12, -4.6]}
        maxDimension={4.4}
      />

      <EquipmentSlot
        file="olympic-barbell.glb"
        position={[0, 0, -1.2]}
        maxDimension={2.8}
      />

      {/* FREE WEIGHTS */}

      <EquipmentSlot
        file="dumbbell-rack-new.glb"
        position={[-7, 0, 3.4]}
        maxDimension={3.2}
      />

      <EquipmentSlot
        file="adjustable-weight-bench.glb"
        position={[-4.1, 0, 2.4]}
        maxDimension={2.8}
      />

      {/* MACHINE ZONE */}

      <EquipmentSlot
        file="cable-crossover-new.glb"
        position={[-1.7, 0, -5.2]}
        maxDimension={4.1}
      />

      <EquipmentSlot
        file="lat-pulldown-new.glb"
        position={[2.7, 0, -5.1]}
        maxDimension={3.5}
      />

      <EquipmentSlot
        file="seated-cable-row-new.glb"
        position={[6.2, 0, -4.5]}
        maxDimension={3.1}
      />

      {/* CARDIO */}

      <EquipmentSlot
        file="gym-treadmill.glb"
        position={[7, 0, 0]}
        maxDimension={3.4}
      />

      <EquipmentSlot
        file="stair-climber-machine.glb"
        position={[7, 0, 4.1]}
        maxDimension={3.2}
      />

      {/* FUNCTIONAL TRAINING */}

      <EquipmentSlot
        file="punching-bag.glb"
        position={[-2.2, 0, 5.2]}
        maxDimension={2.8}
      />

      <EquipmentSlot
        file="battle-ropes.glb"
        position={[3.2, 0, 5.5]}
        maxDimension={2.8}
      />
    </>
  );
}

/* =========================================
   MAIN GYM ENVIRONMENT
========================================= */

function GymEnvironment() {
  return (
    <>
      <color attach="background" args={[BLACK]} />
      <fog attach="fog" args={[BLACK, 38, 70]} />

      {/* CONTROLLED AMBIENT LIGHT */}

      <ambientLight intensity={0.2} />

      <hemisphereLight
        args={["#b8aa91", "#050506", 0.24]}
      />

      {/* WARM MAIN LIGHT */}

      <directionalLight
        position={[4, 12, 7]}
        intensity={0.75}
        color="#e5d5b8"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-left={-15}
        shadow-camera-right={15}
        shadow-camera-top={15}
        shadow-camera-bottom={-15}
        shadow-bias={-0.0002}
      />

      {/* LEFT GOLD SPOTLIGHT */}

      <spotLight
        position={[-7, 9, 4]}
        intensity={5}
        angle={0.65}
        penumbra={0.9}
        distance={26}
        color="#d5a66b"
      />

      {/* RIGHT WARM WHITE SPOTLIGHT */}

      <spotLight
        position={[7, 10, -5]}
        intensity={4}
        angle={0.65}
        penumbra={0.9}
        distance={26}
        color="#e1d2b9"
      />

      {/* SUBTLE REAR WALL LIGHT */}

      <spotLight
        position={[0, 8, -7]}
        intensity={3}
        angle={0.75}
        penumbra={1}
        distance={18}
        color="#c79a60"
      />

      {/* PREMIUM DARK RUBBER FLOOR */}

      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -0.08, 0]}
        receiveShadow
      >
        <planeGeometry args={[21, 18]} />
        <meshStandardMaterial
          color="#08090b"
          roughness={0.98}
          metalness={0.02}
        />
      </mesh>

      <FloorLines />

      {/* REAR WALL */}

      <mesh position={[0, 4.5, -9]}>
        <boxGeometry args={[21, 9, 0.4]} />
        <meshStandardMaterial color="#08090b" roughness={0.9} />
      </mesh>

      <RearFeatureWall />

      {/* SIDE WALLS */}

      <SideWall side="left" />
      <SideWall side="right" />

      {/* GLASS PARTITIONS */}

      <GlassPartition position={[-9.6, 2.3, 0]} />
      <GlassPartition position={[9.6, 2.3, 0]} />

      {/* CEILING */}

      <CeilingStructure />

      {/* EQUIPMENT */}

      <SceneErrorBoundary>
        <EquipmentLayout />
      </SceneErrorBoundary>

      {/* LOADING */}

      <SceneLoadingOverlay />

      {/* SOFT CONTACT SHADOWS */}

      <ContactShadows
        position={[0, -0.045, 0]}
        opacity={0.32}
        scale={24}
        blur={3}
        far={9}
      />
    </>
  );
}

export default GymEnvironment;
