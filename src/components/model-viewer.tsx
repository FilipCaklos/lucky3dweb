"use client";

import { useEffect, useRef } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import { STLLoader } from "three/examples/jsm/loaders/STLLoader.js";
import { OBJLoader } from "three/examples/jsm/loaders/OBJLoader.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

type ModelViewerProps = {
  fileUrl: string;
  format: string;
};

function LoadedModel({ fileUrl, format }: ModelViewerProps) {
  const groupRef = useRef<THREE.Group>(null);

  useEffect(() => {
    let disposed = false;
    const group = groupRef.current;

    if (!group) {
      return;
    }

    group.clear();

    const normalized = format.toLowerCase();

    if (normalized === "stl") {
      const loader = new STLLoader();
      loader.load(
        fileUrl,
        (geometry) => {
          if (disposed) return;
          geometry.center();
          const material = new THREE.MeshStandardMaterial({
            color: "#3f3f46",
            metalness: 0.1,
            roughness: 0.55,
          });
          const mesh = new THREE.Mesh(geometry, material);
          mesh.rotation.x = -Math.PI / 2;
          group.add(mesh);
        },
        undefined,
        () => undefined
      );
      return () => {
        disposed = true;
      };
    }

    if (normalized === "obj") {
      const loader = new OBJLoader();
      loader.load(
        fileUrl,
        (obj) => {
          if (disposed) return;
          obj.traverse((child) => {
            if (child instanceof THREE.Mesh) {
              child.material = new THREE.MeshStandardMaterial({
                color: "#3f3f46",
                metalness: 0.1,
                roughness: 0.55,
              });
            }
          });
          group.add(obj);
        },
        undefined,
        () => undefined
      );
      return () => {
        disposed = true;
      };
    }

    if (normalized === "glb" || normalized === "gltf") {
      const loader = new GLTFLoader();
      loader.load(
        fileUrl,
        (gltf) => {
          if (disposed) return;
          group.add(gltf.scene);
        },
        undefined,
        () => undefined
      );
      return () => {
        disposed = true;
      };
    }

    return () => {
      disposed = true;
    };
  }, [fileUrl, format]);

  return (
    <group ref={groupRef} />
  );
}

export function ModelViewer({ fileUrl, format }: ModelViewerProps) {
  return (
    <div className="h-[460px] w-full overflow-hidden rounded-xl border border-black/10 bg-white">
      <Canvas camera={{ position: [2.5, 2.5, 2.5], fov: 60 }}>
        <ambientLight intensity={0.7} />
        <directionalLight intensity={1.2} position={[5, 6, 5]} />
        <LoadedModel fileUrl={fileUrl} format={format} />
        <gridHelper args={[10, 10, "#a1a1aa", "#d4d4d8"]} />
        <OrbitControls makeDefault enablePan enableRotate enableZoom />
      </Canvas>
    </div>
  );
}
