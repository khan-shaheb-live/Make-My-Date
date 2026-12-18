"use client";

import { Suspense, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import { GALLERY_THEMES } from "@/lib/gallery-themes";
import { generateGalleryLayout } from "@/lib/gallery-layout";
import { DEMO_PHOTO_URLS } from "@/lib/demo-data";
import { GalleryThemeId } from "@/types";
import { GalleryArchitecture } from "@/components/gallery-3d/gallery-architecture";
import { FramedPhoto } from "@/components/gallery-3d/framed-photo";

function GentleCameraGlide() {
  const angleRef = useRef(0);
  useFrame((state, delta) => {
    angleRef.current += delta * 0.16;
    const x = Math.sin(angleRef.current) * 1.4;
    const z = 3.2 + Math.cos(angleRef.current * 0.7) * 0.7;
    state.camera.position.lerp(new THREE.Vector3(x, 1.85, z), 0.04);
    state.camera.lookAt(0, 1.85, -4.5);
  });
  return null;
}

interface GalleryPreview3DProps {
  themeId: GalleryThemeId;
  photoUrls?: string[];
  autoGlide?: boolean;
  className?: string;
}

export function GalleryPreview3D({
  themeId,
  photoUrls = DEMO_PHOTO_URLS.slice(0, 5),
  autoGlide = true,
  className = "w-full h-full",
}: GalleryPreview3DProps) {
  const theme = GALLERY_THEMES[themeId] || GALLERY_THEMES["romantic-rose"];
  const layout = useMemo(() => generateGalleryLayout(5), []);

  return (
    <div className={`relative overflow-hidden bg-[#16121D] ${className}`}>
      <Canvas
        dpr={[1, 1.5]}
        camera={{ position: [0, 1.85, 3.6], fov: 58, near: 0.1, far: 60 }}
        gl={{ antialias: true, powerPreference: "high-performance" }}
      >
        <color attach="background" args={[theme.fogColor]} />
        <fog attach="fog" args={[theme.fogColor, 8, 28]} />

        <Suspense fallback={null}>
          <GalleryArchitecture
            layout={layout}
            theme={theme}
            quality="balanced"
            partnerName="You"
            onEnterProposal={() => {}}
          />

          {layout.photoSlots.map((slot, idx) => {
            const url = photoUrls[idx % photoUrls.length];
            return (
              <FramedPhoto
                key={`preview-slot-${idx}`}
                url={url}
                index={idx}
                position={slot.position}
                rotationY={slot.rotationY}
                theme={theme}
                quality="balanced"
                onSelect={() => {}}
              />
            );
          })}

          {autoGlide ? (
            <GentleCameraGlide />
          ) : (
            <OrbitControls
              enableZoom={false}
              enablePan={false}
              target={[0, 1.8, -2]}
              maxPolarAngle={Math.PI / 1.9}
              minPolarAngle={Math.PI / 3}
            />
          )}
        </Suspense>
      </Canvas>
    </div>
  );
}
