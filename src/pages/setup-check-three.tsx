/**
 * TEMPORARY — part of the Phase 1 setup check. Lazy-loaded so three.js stays out
 * of the main bundle, which is how 3D scenes should be loaded in Phase 2 as well.
 */
import { Canvas, useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import type { Mesh } from 'three'

function Spinner() {
  const mesh = useRef<Mesh>(null)
  useFrame((_, delta) => {
    if (mesh.current) mesh.current.rotation.y += delta
  })
  return (
    <mesh ref={mesh}>
      <icosahedronGeometry args={[1, 0]} />
      <meshBasicMaterial color="#990000" wireframe />
    </mesh>
  )
}

export default function SetupCheckThree() {
  return (
    <div className="mt-6 h-40 w-40" data-check="three" aria-label="three.js check">
      <Canvas dpr={[1, 1.5]} camera={{ position: [0, 0, 3] }}>
        <Spinner />
      </Canvas>
    </div>
  )
}
