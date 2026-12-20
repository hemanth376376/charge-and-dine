"use client";

import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";

function Vehicle({ color, position, compact = false }: { color: string; position: [number, number, number]; compact?: boolean }) {
  return (
    <group position={position} scale={compact ? 0.72 : 1}>
      <mesh position={[0, 0.58, 0]} castShadow>
        <boxGeometry args={[1.65, 0.55, 3.15]} />
        <meshStandardMaterial color={color} metalness={0.75} roughness={0.24} />
      </mesh>
      <mesh position={[0, 0.98, -0.15]} castShadow>
        <boxGeometry args={[1.32, 0.58, 1.65]} />
        <meshPhysicalMaterial color="#10253a" metalness={0.25} roughness={0.12} transmission={0.22} transparent opacity={0.94} />
      </mesh>
      {[-1, 1].map((x) => [-1, 1].map((z) => (
        <mesh key={`${x}-${z}`} position={[x * 0.82, 0.42, z * 1.02]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.32, 0.32, 0.17, 24]} />
          <meshStandardMaterial color="#07101c" metalness={0.75} roughness={0.3} />
        </mesh>
      )))}
      <mesh position={[0, 0.59, 1.6]}>
        <boxGeometry args={[0.92, 0.11, 0.035]} />
        <meshBasicMaterial color="#76fff1" />
      </mesh>
    </group>
  );
}

function ChargingPost({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.62, 0]} castShadow>
        <boxGeometry args={[0.34, 1.24, 0.28]} />
        <meshStandardMaterial color="#dce8f4" metalness={0.35} roughness={0.35} />
      </mesh>
      <mesh position={[0, 0.98, 0.148]}>
        <boxGeometry args={[0.2, 0.25, 0.012]} />
        <meshBasicMaterial color="#22d3ee" />
      </mesh>
      <mesh position={[0.07, 0.3, 0.2]} rotation={[0, 0, -0.4]}>
        <torusGeometry args={[0.36, 0.025, 8, 24, Math.PI]} />
        <meshStandardMaterial color="#52e8d2" emissive="#30cfc2" emissiveIntensity={0.7} />
      </mesh>
      <mesh position={[0, 0.05, 0]}>
        <boxGeometry args={[0.54, 0.08, 0.46]} />
        <meshStandardMaterial color="#1e3348" />
      </mesh>
    </group>
  );
}

function ChargePulse() {
  return (
    <mesh position={[-2.2, 1.2, -0.75]}>
      <sphereGeometry args={[0.08, 16, 16]} />
      <meshBasicMaterial color="#8bff9a" />
    </mesh>
  );
}

function StationModel() {
  return (
    <>
      <ambientLight intensity={1.2} />
      <directionalLight position={[5, 9, 4]} intensity={3} castShadow />
      <pointLight position={[-3, 3, -2]} color="#18c5eb" intensity={2} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.08, 0]} receiveShadow>
        <planeGeometry args={[18, 14]} />
        <meshStandardMaterial color="#eaf3ee" roughness={0.86} />
      </mesh>
      <gridHelper args={[18, 24, "#b2ccc2", "#d0e0d9"]} position={[0, -0.065, 0]} />
      <mesh position={[0, 2.25, -2.35]} castShadow>
        <boxGeometry args={[7.2, 0.22, 3]} />
        <meshStandardMaterial color="#dcebe5" metalness={0.3} roughness={0.42} />
      </mesh>
      <mesh position={[0, 2.4, -2.35]}>
        <boxGeometry args={[6.9, 0.035, 2.7]} />
        <meshStandardMaterial color="#a8eee1" emissive="#5dd6bf" emissiveIntensity={0.35} />
      </mesh>
      <group position={[4.6, 0, 0]}>
        <mesh position={[0, 1.18, -5.15]} castShadow receiveShadow>
          <boxGeometry args={[4.5, 2.35, 1.75]} />
          <meshStandardMaterial color="#e0e9df" metalness={0.08} roughness={0.72} />
        </mesh>
        <mesh position={[0, 2.4, -5.15]} castShadow>
          <boxGeometry args={[4.8, 0.16, 1.95]} />
          <meshStandardMaterial color="#c7d7ca" metalness={0.18} roughness={0.5} />
        </mesh>
        <mesh position={[-0.55, 1.35, -4.25]}>
          <boxGeometry args={[2.4, 1.15, 0.04]} />
          <meshPhysicalMaterial color="#67e4e6" emissive="#168c99" emissiveIntensity={0.75} roughness={0.15} metalness={0.12} />
        </mesh>
        <mesh position={[1.45, 1.05, -4.24]}>
          <boxGeometry args={[0.68, 1.82, 0.05]} />
          <meshStandardMaterial color="#759a87" metalness={0.25} roughness={0.32} />
        </mesh>
        <mesh position={[0, 2.02, -4.2]}>
          <boxGeometry args={[1.9, 0.24, 0.08]} />
          <meshStandardMaterial color="#ffffff" />
        </mesh>
        <mesh position={[0, 2.02, -4.15]}>
          <boxGeometry args={[1.72, 0.035, 0.02]} />
          <meshBasicMaterial color="#9af288" />
        </mesh>
      </group>
      {[-3.15, 3.15].map((x) => [-3.35, -1.35].map((z) => (
        <mesh key={`${x}-${z}`} position={[x, 1.08, z]} castShadow>
          <boxGeometry args={[0.15, 2.15, 0.15]} />
          <meshStandardMaterial color="#60788b" metalness={0.65} />
        </mesh>
      )))}
      <mesh position={[0, -0.02, 2.8]}>
        <boxGeometry args={[7.3, 0.08, 2.3]} />
        <meshStandardMaterial color="#d8e6df" roughness={0.68} />
      </mesh>
      <Vehicle color="#16c7da" position={[-1.8, 0, -1.1]} />
      <Vehicle color="#d7e4ea" position={[2.05, 0, 1.8]} compact />
      <ChargingPost position={[-3.9, 0, -0.8]} />
      <ChargingPost position={[3.9, 0, 0.7]} />
      <ChargePulse />
      <OrbitControls enablePan={false} minDistance={7} maxDistance={13} minPolarAngle={0.75} maxPolarAngle={1.45} />
    </>
  );
}

export function StationScene() {
  return (
    <Canvas shadows="soft" camera={{ position: [7.6, 6.1, 8.5], fov: 36 }} dpr={[1, 1.5]}>
      <color attach="background" args={["#edf6f1"]} />
      <fog attach="fog" args={["#edf6f1", 11, 22]} />
      <StationModel />
    </Canvas>
  );
}
