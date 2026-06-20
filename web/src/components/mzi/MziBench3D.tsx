import { Canvas } from "@react-three/fiber";
import { Line, Text, OrbitControls } from "@react-three/drei";
import { vizColor } from "../../theme/vizColors";
import { mziStages } from "../../engine/measurement";
import {
  D0_OUTPUT,
  D1_OUTPUT,
  LOWER_ARM,
  MZI_LAYOUT,
  UPPER_ARM,
  gridToScene3D,
  phiToLambda,
  pointsToScene3D,
} from "./mziGridGeometry";
import { mziPhotonMarkers } from "./mziPhotonAnimation";

interface Props {
  phi: number;
  secondBS: boolean;
  progress: number;
  colorblind: boolean;
}

function BeamSplitter({ position, label }: { position: [number, number, number]; label: string }) {
  return (
    <group position={position}>
      <mesh rotation={[0, 0, Math.PI / 4]}>
        <boxGeometry args={[0.42, 0.04, 0.42]} />
        <meshStandardMaterial color="#8899aa" transparent opacity={0.85} />
      </mesh>
      <Text position={[0, 0.28, 0]} fontSize={0.09} color="#a8b4c0" anchorX="center">
        {label}
      </Text>
    </group>
  );
}

function Mirror({ position, rotationZ = -0.55 }: { position: [number, number, number]; rotationZ?: number }) {
  return (
    <mesh position={position} rotation={[0, 0, rotationZ]}>
      <boxGeometry args={[0.38, 0.05, 0.12]} />
      <meshStandardMaterial color="#c0c8d0" metalness={0.6} roughness={0.25} />
    </mesh>
  );
}

function Bench({ phi, secondBS, progress, colorblind }: Props) {
  const c = {
    primary: vizColor("primary", colorblind),
    source: vizColor("source", colorblind),
    pathUpper: vizColor("pathUpper", colorblind),
    pathLower: vizColor("pathLower", colorblind),
    d0: vizColor("d0", colorblind),
    d1: vizColor("d1", colorblind),
  };

  const stages = mziStages(phi);
  const final = secondBS ? stages[3].amplitudes : stages[2].amplitudes;
  const p0 = final[0].re ** 2 + final[0].im ** 2;
  const p1 = final[1].re ** 2 + final[1].im ** 2;
  const lambda = phiToLambda(phi);
  const photons = mziPhotonMarkers(progress, secondBS, p0, p1);

  const colorByKey = {
    primary: c.primary,
    pathUpper: c.pathUpper,
    pathLower: c.pathLower,
    d0: c.d0,
    d1: c.d1,
  };

  const upperArm = pointsToScene3D(UPPER_ARM);
  const lowerArm = pointsToScene3D(LOWER_ARM);
  const d0Out = pointsToScene3D(D0_OUTPUT);
  const d1Out = pointsToScene3D(D1_OUTPUT);

  const src = gridToScene3D(MZI_LAYOUT.source);
  const bs1 = gridToScene3D(MZI_LAYOUT.bs1);
  const bs2 = gridToScene3D(MZI_LAYOUT.bs2);
  const mirrorU = gridToScene3D(MZI_LAYOUT.mirrorUpper);
  const mirrorL = gridToScene3D(MZI_LAYOUT.mirrorLower);
  const phase = gridToScene3D(MZI_LAYOUT.phaseShifter, 0.1);
  const det0 = gridToScene3D(MZI_LAYOUT.d0);
  const det1 = gridToScene3D(MZI_LAYOUT.d1);

  return (
    <>
      <ambientLight intensity={0.4} />
      <directionalLight position={[4, 8, 5]} intensity={0.75} color={c.primary} />
      <directionalLight position={[-3, 2, -2]} intensity={0.25} />

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]}>
        <planeGeometry args={[8, 5]} />
        <meshStandardMaterial color="#111118" />
      </mesh>

      <Line points={upperArm} color={c.pathUpper} lineWidth={2} transparent opacity={0.4 + 0.5 * p0} />
      <Line points={lowerArm} color={c.pathLower} lineWidth={2} transparent opacity={0.4 + 0.5 * p1} />
      {secondBS && (
        <>
          <Line points={d0Out} color={c.d0} lineWidth={2} transparent opacity={0.45 + 0.45 * p0} />
          <Line points={d1Out} color={c.d1} lineWidth={2} transparent opacity={0.45 + 0.45 * p1} />
        </>
      )}

      <mesh position={src} rotation={[0, 0, -Math.PI / 2]}>
        <coneGeometry args={[0.14, 0.32, 16]} />
        <meshStandardMaterial color={c.source} emissive={c.source} emissiveIntensity={0.45} />
      </mesh>
      <Text position={[src[0] - 0.35, src[1] - 0.25, src[2]]} fontSize={0.08} color="#8b949e">
        source
      </Text>

      <BeamSplitter position={bs1} label="BS₁" />
      {secondBS && <BeamSplitter position={bs2} label="BS₂" />}

      <Mirror position={mirrorU} rotationZ={-0.5} />
      <Mirror position={mirrorL} rotationZ={0.5} />

      <group position={phase}>
        <mesh>
          <boxGeometry args={[0.38, 0.22, 0.1]} />
          <meshStandardMaterial color={c.primary} transparent opacity={0.18} emissive={c.primary} emissiveIntensity={0.15} />
        </mesh>
        <Text position={[0, 0, 0.12]} fontSize={0.08} color={c.primary} anchorX="center">
          {lambda.toFixed(2)}λ
        </Text>
      </group>

      {photons.map((photon, i) => {
        const [x, y, z] = gridToScene3D([photon.x, photon.y], 0.14);
        const color = colorByKey[photon.colorKey];
        const r = 0.065 * (photon.scale ?? 1);
        return (
          <mesh key={i} position={[x, y, z]}>
            <sphereGeometry args={[r, 16, 16]} />
            <meshStandardMaterial
              color={color}
              emissive={color}
              emissiveIntensity={1.1 * photon.opacity}
              transparent
              opacity={Math.min(1, photon.opacity * 1.2)}
            />
          </mesh>
        );
      })}

      <mesh position={det0}>
        <cylinderGeometry args={[0.15, 0.15, 0.28, 20]} />
        <meshStandardMaterial color={c.d0} emissive={c.d0} emissiveIntensity={0.35} />
      </mesh>
      <Text position={[det0[0], det0[1] + 0.32, det0[2]]} fontSize={0.1} color={c.d0} anchorX="center">
        D₀
      </Text>

      <mesh position={det1}>
        <cylinderGeometry args={[0.15, 0.15, 0.28, 20]} />
        <meshStandardMaterial color={c.d1} emissive={c.d1} emissiveIntensity={0.35} />
      </mesh>
      <Text position={[det1[0], det1[1] - 0.32, det1[2]]} fontSize={0.1} color={c.d1} anchorX="center">
        D₁
      </Text>

      <OrbitControls enablePan minDistance={4.5} maxDistance={14} maxPolarAngle={Math.PI / 2.05} target={[0, 0.2, 0]} />
    </>
  );
}

export function MziBench3D(props: Props) {
  return (
    <div className="canvas-3d h-full w-full">
      <Canvas camera={{ position: [0, 2.8, 7.2], fov: 42 }}>
        <color attach="background" args={["#0a0a0f"]} />
        <Bench {...props} />
      </Canvas>
    </div>
  );
}
