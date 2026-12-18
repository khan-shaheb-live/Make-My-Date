"use client";

import { useState } from "react";
import { Sparkles, Text, MeshReflectorMaterial } from "@react-three/drei";
import { GalleryLayout } from "@/lib/gallery-layout";
import { GalleryThemeConfig, QualityLevel } from "@/types";

interface GalleryArchitectureProps {
  layout: GalleryLayout;
  theme: GalleryThemeConfig;
  quality: QualityLevel;
  partnerName?: string;
  onEnterProposal?: () => void;
}

export function GalleryArchitecture({
  layout,
  theme,
  quality,
  partnerName,
  onEnterProposal,
}: GalleryArchitectureProps) {
  const [portalHovered, setPortalHovered] = useState(false);

  const floorCenterZ = (layout.minZ + layout.maxZ) / 2;
  const floorWidth = layout.maxX - layout.minX + 1.2;
  const floorDepth = layout.totalDepth + 1.2;

  return (
    <group>
      {/* Ambient & Hemisphere museum fill light */}
      <ambientLight color={theme.ambientColor} intensity={theme.ambientIntensity} />
      <hemisphereLight
        args={[theme.ceilingColor, theme.floorColor, 0.45]}
      />

      {/* Floor */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0, floorCenterZ]}
        receiveShadow={quality !== "performance"}
      >
        <planeGeometry args={[floorWidth, floorDepth]} />
        {quality === "high" ? (
          <MeshReflectorMaterial
            blur={[260, 80]}
            resolution={512}
            mixBlur={0.9}
            mixStrength={0.35}
            roughness={theme.floorRoughness}
            depthScale={1}
            minDepthThreshold={0.4}
            maxDepthThreshold={1.4}
            color={theme.floorColor}
            metalness={theme.floorMetalness}
            mirror={0.25}
          />
        ) : (
          <meshStandardMaterial
            color={theme.floorColor}
            roughness={theme.floorRoughness}
            metalness={theme.floorMetalness}
          />
        )}
      </mesh>

      {/* Ceiling */}
      <mesh
        rotation={[Math.PI / 2, 0, 0]}
        position={[0, 4.4, floorCenterZ]}
      >
        <planeGeometry args={[floorWidth, floorDepth]} />
        <meshStandardMaterial color={theme.ceilingColor} roughness={0.9} />
      </mesh>

      {/* Architectural Walls + Baseboards + Crown Trim */}
      {layout.walls.map((wall) => (
        <group key={wall.id} position={[wall.x, wall.height / 2, wall.z]}>
          <mesh
            castShadow={quality === "high"}
            receiveShadow={quality !== "performance"}
          >
            <boxGeometry args={[wall.width, wall.height, wall.depth]} />
            <meshStandardMaterial
              color={theme.wallColor}
              roughness={0.85}
              metalness={0.04}
            />
          </mesh>
          {/* Baseboard */}
          <mesh position={[0, -wall.height / 2 + 0.08, 0]}>
            <boxGeometry
              args={[wall.width + 0.04, 0.16, wall.depth + 0.04]}
            />
            <meshStandardMaterial
              color={theme.trimColor}
              roughness={0.4}
              metalness={theme.hasGoldColumns ? 0.65 : 0.1}
            />
          </mesh>
          {/* Crown molding */}
          <mesh position={[0, wall.height / 2 - 0.07, 0]}>
            <boxGeometry
              args={[wall.width + 0.05, 0.14, wall.depth + 0.05]}
            />
            <meshStandardMaterial
              color={theme.trimColor}
              roughness={0.4}
              metalness={theme.hasGoldColumns ? 0.65 : 0.1}
            />
          </mesh>
        </group>
      ))}

      {/* Room-level architectural lighting, benches, columns & florals */}
      {layout.rooms.map((room) => (
        <group key={`room-decor-${room.index}`} position={[0, 0, room.centerZ]}>
          {/* Overhead recessed ceiling light fixture */}
          <mesh position={[0, 4.35, 0]}>
            <boxGeometry args={[2.8, 0.06, 5.2]} />
            <meshStandardMaterial
              color="#FFFFFF"
              emissive={theme.spotlightColor}
              emissiveIntensity={1.15}
            />
          </mesh>

          <pointLight
            position={[0, 3.9, 0]}
            color={theme.spotlightColor}
            intensity={theme.spotlightIntensity}
            distance={14}
            decay={1.8}
            castShadow={quality === "high"}
          />

          {/* Center museum bench (Modern Minimal & Romantic Rose) */}
          {!theme.hasParticles && (
            <group position={[0, 0, 0]}>
              <mesh position={[0, 0.44, 0]} castShadow={quality !== "performance"}>
                <boxGeometry args={[2.2, 0.1, 0.72]} />
                <meshStandardMaterial
                  color={theme.trimColor}
                  roughness={0.45}
                />
              </mesh>
              <mesh position={[-0.82, 0.22, 0]}>
                <boxGeometry args={[0.1, 0.44, 0.6]} />
                <meshStandardMaterial
                  color={theme.frameColor}
                  metalness={0.5}
                  roughness={0.35}
                />
              </mesh>
              <mesh position={[0.82, 0.22, 0]}>
                <boxGeometry args={[0.1, 0.44, 0.6]} />
                <meshStandardMaterial
                  color={theme.frameColor}
                  metalness={0.5}
                  roughness={0.35}
                />
              </mesh>
            </group>
          )}

          {/* Theme-specific Romantic Rose floral pedestals */}
          {theme.hasFlorals &&
            [-4.1, 4.1].map((px, i) => (
              <group key={`floral-${i}`} position={[px, 0, 4.3]}>
                <mesh position={[0, 0.55, 0]}>
                  <cylinderGeometry args={[0.24, 0.28, 1.1, 20]} />
                  <meshStandardMaterial color="#FAF0ED" roughness={0.6} />
                </mesh>
                <mesh position={[0, 1.25, 0]}>
                  <sphereGeometry args={[0.28, 16, 16]} />
                  <meshStandardMaterial
                    color="#FF8FB1"
                    emissive="#FF4F87"
                    emissiveIntensity={0.22}
                    roughness={0.7}
                  />
                </mesh>
              </group>
            ))}

          {/* Theme-specific Luxury Royal gilded columns */}
          {theme.hasGoldColumns &&
            [
              [-4.5, 4.6],
              [4.5, 4.6],
              [-4.5, -4.6],
              [4.5, -4.6],
            ].map(([cx, cz], i) => (
              <mesh key={`col-${i}`} position={[cx, 2.2, cz]}>
                <cylinderGeometry args={[0.22, 0.26, 4.4, 24]} />
                <meshStandardMaterial
                  color="#D4AF37"
                  metalness={0.85}
                  roughness={0.22}
                />
              </mesh>
            ))}
        </group>
      ))}

      {/* Dreamy Lavender floating luminous particles */}
      {theme.hasParticles && quality !== "performance" && (
        <Sparkles
          count={quality === "high" ? 140 : 75}
          scale={[9, 4, layout.totalDepth]}
          position={[0, 2.2, floorCenterZ]}
          size={3.2}
          speed={0.35}
          color="#C9B0FF"
        />
      )}

      {/* Proposal Portal at the end of the final exhibition room */}
      {onEnterProposal && (
        <group
          position={layout.proposalPortalPosition}
          onPointerOver={(e) => {
            e.stopPropagation();
            setPortalHovered(true);
            document.body.style.cursor = "pointer";
          }}
          onPointerOut={() => {
            setPortalHovered(false);
            document.body.style.cursor = "auto";
          }}
          onClick={(e) => {
            e.stopPropagation();
            onEnterProposal();
          }}
        >
          {/* Outer illuminated portal frame */}
          <mesh>
            <boxGeometry args={[3.1, 2.6, 0.14]} />
            <meshStandardMaterial
              color={theme.frameColor}
              metalness={0.75}
              roughness={0.2}
              emissive={theme.accentColor}
              emissiveIntensity={portalHovered ? 0.45 : 0.2}
            />
          </mesh>

          {/* Glowing cinematic screen */}
          <mesh position={[0, 0, 0.08]}>
            <planeGeometry args={[2.75, 2.25]} />
            <meshStandardMaterial
              color="#2A173B"
              emissive={theme.accentColor}
              emissiveIntensity={portalHovered ? 0.75 : 0.45}
              roughness={0.2}
            />
          </mesh>

          <Text
            position={[0, 0.35, 0.12]}
            fontSize={0.2}
            color="#FFFFFF"
            anchorX="center"
            anchorY="middle"
            maxWidth={2.4}
            textAlign="center"
          >
            {partnerName
              ? `For ${partnerName}`
              : "The Final Chapter"}
          </Text>

          <Text
            position={[0, -0.1, 0.12]}
            fontSize={0.14}
            color="#FFE6F0"
            anchorX="center"
            anchorY="middle"
            maxWidth={2.3}
            textAlign="center"
          >
            Click to Reveal Your Surprise
          </Text>

          <pointLight
            position={[0, 0.2, 1.4]}
            color={theme.accentColor}
            intensity={portalHovered ? 3.2 : 2.0}
            distance={7}
          />
        </group>
      )}
    </group>
  );
}
