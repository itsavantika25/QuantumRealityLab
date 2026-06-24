import { useMemo } from "react";
import { Canvas } from "@react-three/fiber";
import { Line, Sphere } from "@react-three/drei";
import type { BlochVector } from "../../engine/bloch";
import { vizColor } from "../../theme/vizColors";
import { useLabStore } from "../../store/labStore";

function BlochScene({ bloch, colorblind }: { bloch: BlochVector; colorblind: boolean }) {
  const stateColor = vizColor("stateVector", colorblind);
  const equatorColor = vizColor("pathUpper", colorblind);

  const statePoint = useMemo(
    () => [bloch.x, bloch.z, -bloch.y] as [number, number, number],
    [bloch.x, bloch.y, bloch.z]
  );

  const equator = useMemo(() => {
    const pts: [number, number, number][] = [];
    for (let i = 0; i <= 48; i++) {
      const t = (i / 48) * Math.PI * 2;
      pts.push([Math.cos(t), 0, Math.sin(t)]);
    }
    return pts;
  }, []);

  return (
    <>
      <ambientLight intensity={0.5} />
      <directionalLight position={[2, 3, 2]} intensity={0.6} />
      <Sphere args={[1, 32, 32]}>
        <meshStandardMaterial color="#1E293B" transparent opacity={0.12} />
      </Sphere>
      <Sphere args={[1, 24, 24]}>
        <meshStandardMaterial color="#334155" transparent opacity={0.45} wireframe />
      </Sphere>
      <Line points={equator} color={equatorColor} lineWidth={1} transparent opacity={0.4} />
      <Line points={[[0, 0, 0], statePoint]} color={stateColor} lineWidth={2} />
      <mesh position={statePoint}>
        <sphereGeometry args={[0.05, 12, 12]} />
        <meshStandardMaterial color={stateColor} emissive={stateColor} emissiveIntensity={0.6} />
      </mesh>
    </>
  );
}

export function BlochSphere({ bloch }: { bloch: BlochVector }) {
  const colorblind = useLabStore((s) => s.colorblindMode);

  return (
    <div className="h-36 w-full overflow-hidden rounded border border-lab-border bg-black/40">
      <Canvas camera={{ position: [2, 1.4, 2], fov: 45 }}>
        <BlochScene bloch={bloch} colorblind={colorblind} />
      </Canvas>
    </div>
  );
}
