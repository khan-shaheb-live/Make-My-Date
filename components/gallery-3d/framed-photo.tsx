"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { Text } from "@react-three/drei";
import { GalleryThemeConfig, QualityLevel } from "@/types";

interface FramedPhotoProps {
  url: string;
  index: number;
  position: [number, number, number];
  rotationY: number;
  theme: GalleryThemeConfig;
  quality: QualityLevel;
  onSelect: (index: number) => void;
}

export function FramedPhoto({
  url,
  index,
  position,
  rotationY,
  theme,
  quality,
  onSelect,
}: FramedPhotoProps) {
  const [texture, setTexture] = useState<THREE.Texture | null>(null);
  const [aspect, setAspect] = useState<number>(1.35);
  const [hovered, setHovered] = useState(false);
  const [isNear, setIsNear] = useState(false);
  const groupRef = useRef<THREE.Group>(null);
  const { camera } = useThree();

  useEffect(() => {
    let active = true;

    if (url.toLowerCase().endsWith(".svg")) {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => {
        if (!active) return;
        const w = img.naturalWidth || 900;
        const h = img.naturalHeight || 650;
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        if (ctx) {
          ctx.drawImage(img, 0, 0, w, h);
          const tex = new THREE.CanvasTexture(canvas);
          tex.colorSpace = THREE.SRGBColorSpace;
          tex.minFilter = THREE.LinearMipmapLinearFilter;
          tex.magFilter = THREE.LinearFilter;
          tex.needsUpdate = true;
          setAspect(w / h);
          setTexture(tex);
        }
      };
      img.src = url;
    } else {
      const loader = new THREE.TextureLoader();
      loader.setCrossOrigin("anonymous");

      loader.load(
        url,
        (loaded) => {
          if (!active) {
            loaded.dispose();
            return;
          }
          loaded.colorSpace = THREE.SRGBColorSpace;
          loaded.minFilter = THREE.LinearMipmapLinearFilter;
          loaded.magFilter = THREE.LinearFilter;
          loaded.generateMipmaps = true;

          const img = loaded.image as { width?: number; height?: number } | undefined;
          if (img?.width && img?.height) {
            setAspect(img.width / img.height);
          }
          setTexture(loaded);
        },
        undefined,
        () => {
          // Ignore failed texture load gracefully; placeholder mat remains visible
        }
      );
    }

    return () => {
      active = false;
      setTexture((prev) => {
        prev?.dispose();
        return null;
      });
    };
  }, [url]);

  // Compute physical art dimensions preserving aspect ratio
  const { artW, artH } = useMemo(() => {
    const maxW = 2.05;
    const maxH = 1.52;
    if (aspect >= maxW / maxH) {
      return { artW: maxW, artH: maxW / aspect };
    }
    return { artW: maxH * aspect, artH: maxH };
  }, [aspect]);

  const matW = artW + 0.18;
  const matH = artH + 0.18;
  const frameW = matW + 0.12;
  const frameH = matH + 0.12;

  useFrame(() => {
    if (!groupRef.current) return;
    const dist = camera.position.distanceTo(groupRef.current.position);
    const nearNow = dist < 4.2;
    if (nearNow !== isNear) {
      setIsNear(nearNow);
    }
  });

  const highlighted = hovered || isNear;

  return (
    <group
      ref={groupRef}
      position={position}
      rotation={[0, rotationY, 0]}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        setHovered(false);
        document.body.style.cursor = "auto";
      }}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(index);
      }}
    >
      {/* Outer sculpted frame */}
      <mesh castShadow={quality !== "performance"} receiveShadow>
        <boxGeometry args={[frameW, frameH, 0.07]} />
        <meshStandardMaterial
          color={theme.frameColor}
          metalness={theme.frameMetalness}
          roughness={theme.frameRoughness}
          emissive={highlighted ? theme.accentColor : "#000000"}
          emissiveIntensity={highlighted ? 0.14 : 0}
        />
      </mesh>

      {/* Inner museum mat board */}
      <mesh position={[0, 0, 0.032]} receiveShadow>
        <boxGeometry args={[matW, matH, 0.015]} />
        <meshStandardMaterial color={theme.matColor} roughness={0.85} />
      </mesh>

      {/* Artwork canvas */}
      <mesh position={[0, 0, 0.042]}>
        <planeGeometry args={[artW, artH]} />
        {texture ? (
          <meshStandardMaterial
            map={texture}
            roughness={0.45}
            metalness={0.02}
          />
        ) : (
          <meshStandardMaterial color="#E9DCE4" roughness={0.7} />
        )}
      </mesh>

      {/* Subtle museum plaque below frame */}
      <mesh position={[0, -frameH / 2 - 0.16, 0.01]}>
        <boxGeometry args={[0.38, 0.09, 0.012]} />
        <meshStandardMaterial
          color={theme.frameColor}
          metalness={0.5}
          roughness={0.35}
        />
      </mesh>

      {/* Dedicated warm gallery light above frame (balanced & high) */}
      {quality !== "performance" && (
        <pointLight
          position={[0, frameH / 2 + 0.55, 0.65]}
          color={theme.spotlightColor}
          intensity={highlighted ? 2.2 : 1.35}
          distance={4.8}
          decay={2}
        />
      )}

      {/* Subtle interaction hint when approached or hovered */}
      {highlighted && (
        <Text
          position={[0, -frameH / 2 - 0.32, 0.04]}
          fontSize={0.11}
          color={theme.accentColor}
          anchorX="center"
          anchorY="middle"
        >
          {`Memory ${index + 1} • Click to View`}
        </Text>
      )}
    </group>
  );
}
