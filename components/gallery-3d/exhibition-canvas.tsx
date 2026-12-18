"use client";

import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas } from "@react-three/fiber";
import {
  ChevronLeft,
  ChevronRight,
  Compass,
  Heart,
  LogOut,
  Maximize2,
  RotateCcw,
  Settings2,
  Sparkles,
  X,
} from "lucide-react";
import { GALLERY_THEMES } from "@/lib/gallery-themes";
import { generateGalleryLayout } from "@/lib/gallery-layout";
import { GalleryThemeId, QualityLevel } from "@/types";
import { GalleryArchitecture } from "@/components/gallery-3d/gallery-architecture";
import { FramedPhoto } from "@/components/gallery-3d/framed-photo";
import { PlayerController } from "@/components/gallery-3d/player-controller";

interface ExhibitionCanvasProps {
  themeId: GalleryThemeId;
  photoUrls: string[];
  title?: string;
  partnerName?: string;
  onExit?: () => void;
  onEnterProposal?: () => void;
}

function isWebGLAvailable(): boolean {
  if (typeof window === "undefined") return true;
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext("webgl") || canvas.getContext("experimental-webgl"))
    );
  } catch {
    return false;
  }
}

export function ExhibitionCanvas({
  themeId,
  photoUrls,
  title = "Our Art Exhibition",
  partnerName,
  onExit,
  onEnterProposal,
}: ExhibitionCanvasProps) {
  const theme = GALLERY_THEMES[themeId] || GALLERY_THEMES["romantic-rose"];
  const layout = useMemo(
    () => generateGalleryLayout(Math.max(1, photoUrls.length)),
    [photoUrls.length]
  );

  const [webglSupported, setWebglSupported] = useState(true);
  const [entered, setEntered] = useState(true);
  const [pointerLocked, setPointerLocked] = useState(false);
  const [quality, setQuality] = useState<QualityLevel>("balanced");
  const [resetCounter, setResetCounter] = useState(0);
  const [currentRoom, setCurrentRoom] = useState(0);
  const [selectedPhotoIdx, setSelectedPhotoIdx] = useState<number | null>(null);
  const [showControlsHelp, setShowControlsHelp] = useState(true);

  // Mobile joystick & touch look refs
  const joystickRef = useRef({ x: 0, y: 0 });
  const lookDeltaRef = useRef({ dx: 0, dy: 0 });
  const [knobPos, setKnobPos] = useState({ x: 0, y: 0 });
  const joystickOriginRef = useRef<{ x: number; y: number } | null>(null);
  const lastTouchLookRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    setWebglSupported(isWebGLAvailable());
    const timer = setTimeout(() => setShowControlsHelp(false), 7000);
    return () => clearTimeout(timer);
  }, []);

  const dpr: [number, number] =
    quality === "performance"
      ? [0.75, 1]
      : quality === "balanced"
      ? [1, 1.5]
      : [1, 2];

  const handleEnterWalkMode = () => {
    setEntered(true);
    const canvas = document.querySelector("canvas");
    if (canvas && canvas.requestPointerLock) {
      try {
        canvas.requestPointerLock();
      } catch {
        // Mobile or blocked pointer lock gracefully falls back to touch/drag look
      }
    }
  };

  const handleExitWalkMode = () => {
    if (document.pointerLockElement) {
      document.exitPointerLock();
    }
    if (onExit) {
      onExit();
    } else {
      setEntered(false);
    }
  };

  const handleSelectPhoto = (idx: number) => {
    if (document.pointerLockElement) {
      document.exitPointerLock();
    }
    setSelectedPhotoIdx(idx);
  };

  // Fallback for devices without WebGL
  if (!webglSupported) {
    return (
      <div className="min-h-screen bg-[#1C1624] text-white p-6 flex flex-col items-center justify-center">
        <div className="max-w-4xl w-full space-y-6 text-center">
          <h2 className="font-serif text-3xl">{title}</h2>
          <p className="text-sm text-white/70">
            WebGL is unavailable on this device, so we have prepared a curated
            exhibition view of your memories.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {photoUrls.map((url, idx) => (
              <div
                key={idx}
                onClick={() => setSelectedPhotoIdx(idx)}
                className="rounded-2xl overflow-hidden border border-white/15 bg-white/5 cursor-pointer hover:scale-[1.02] transition-transform"
              >
                <img
                  src={url}
                  alt={`Memory ${idx + 1}`}
                  className="w-full h-56 object-cover"
                />
              </div>
            ))}
          </div>
          {onEnterProposal && (
            <button
              onClick={onEnterProposal}
              className="px-7 py-3 rounded-full bg-gradient-to-r from-[#FF4F87] to-[#8B5CF6] font-semibold"
            >
              Continue to Proposal
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div
      className="relative w-full h-full min-h-[540px] select-none overflow-hidden bg-[#14101B]"
      onMouseMove={(e) => {
        // Allow drag-to-look when pointer lock is not active
        if (!pointerLocked && e.buttons === 1 && selectedPhotoIdx === null) {
          lookDeltaRef.current.dx += e.movementX * 1.3;
          lookDeltaRef.current.dy += e.movementY * 1.3;
        }
      }}
    >
      {/* 3D Canvas */}
      <Canvas
        shadows={quality === "high"}
        dpr={dpr}
        camera={{ fov: 62, near: 0.1, far: 95 }}
        gl={{ antialias: quality !== "performance", powerPreference: "high-performance" }}
      >
        <color attach="background" args={[theme.fogColor]} />
        <fog attach="fog" args={[theme.fogColor, 12, 46]} />

        <Suspense fallback={null}>
          <GalleryArchitecture
            layout={layout}
            theme={theme}
            quality={quality}
            partnerName={partnerName}
            onEnterProposal={onEnterProposal}
          />

          {layout.photoSlots.map((slot, idx) => {
            const url = photoUrls[idx];
            if (!url) return null;
            return (
              <FramedPhoto
                key={`slot-${idx}`}
                url={url}
                index={idx}
                position={slot.position}
                rotationY={slot.rotationY}
                theme={theme}
                quality={quality}
                onSelect={handleSelectPhoto}
              />
            );
          })}

          <PlayerController
            layout={layout}
            isActive={entered}
            isModalOpen={selectedPhotoIdx !== null}
            pointerLocked={pointerLocked}
            onPointerLockChange={setPointerLocked}
            joystickRef={joystickRef}
            lookDeltaRef={lookDeltaRef}
            resetCounter={resetCounter}
            onRoomChange={setCurrentRoom}
          />
        </Suspense>
      </Canvas>

      {/* Top HUD Bar */}
      <div className="absolute top-4 left-4 right-4 z-20 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
        <div className="pointer-events-auto liquid-glass-dark text-white rounded-full px-4 py-2 flex items-center gap-3">
          <Sparkles className="w-4 h-4 text-[#FF8FB1]" />
          <div className="text-xs sm:text-sm">
            <span className="font-semibold">{title}</span>
            <span className="hidden sm:inline text-white/60 ml-2">
              • Room {currentRoom + 1} of {layout.rooms.length} (
              {layout.rooms[currentRoom]?.name})
            </span>
          </div>
        </div>

        <div className="pointer-events-auto flex flex-wrap items-center gap-2">
          {/* Quality selector */}
          <div className="liquid-glass-dark rounded-full px-3 py-1.5 flex items-center gap-1.5 text-xs text-white">
            <Settings2 className="w-3.5 h-3.5 text-[#B69CFF]" />
            <select
              aria-label="Graphics quality"
              value={quality}
              onChange={(e) => setQuality(e.target.value as QualityLevel)}
              className="bg-transparent text-white text-xs focus:outline-none cursor-pointer"
            >
              <option value="performance" className="text-black">
                Performance
              </option>
              <option value="balanced" className="text-black">
                Balanced
              </option>
              <option value="high" className="text-black">
                High Quality
              </option>
            </select>
          </div>

          <button
            onClick={() => setResetCounter((c) => c + 1)}
            className="liquid-glass-dark text-white rounded-full px-3.5 py-2 text-xs font-medium flex items-center gap-1.5 hover:bg-white/15 transition cursor-pointer"
            title="Reset View"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Reset View</span>
          </button>

          {!pointerLocked && (
            <button
              onClick={handleEnterWalkMode}
              className="rounded-full px-4 py-2 text-xs font-semibold text-white bg-gradient-to-r from-[#FF4F87] to-[#8B5CF6] shadow-lg flex items-center gap-1.5 hover:brightness-110 transition cursor-pointer"
            >
              <Maximize2 className="w-3.5 h-3.5" />
              <span>Enter Gallery</span>
            </button>
          )}

          {onEnterProposal && (
            <button
              onClick={() => {
                if (document.pointerLockElement) document.exitPointerLock();
                onEnterProposal();
              }}
              className="rounded-full px-4 py-2 text-xs font-semibold text-white bg-gradient-to-r from-[#FF8FB1] to-[#FF4F87] shadow-lg flex items-center gap-1.5 hover:brightness-110 transition cursor-pointer"
            >
              <Heart className="w-3.5 h-3.5 fill-white" />
              <span>Reveal Surprise</span>
            </button>
          )}

          <button
            onClick={handleExitWalkMode}
            className="liquid-glass-dark text-white rounded-full px-3.5 py-2 text-xs font-medium flex items-center gap-1.5 hover:bg-white/15 transition cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Exit Gallery</span>
          </button>
        </div>
      </div>

      {/* Center Reticle when pointer-locked */}
      {pointerLocked && selectedPhotoIdx === null && (
        <div className="pointer-events-none fixed inset-0 flex items-center justify-center z-10">
          <div className="w-2.5 h-2.5 rounded-full bg-white/80 ring-2 ring-[#FF4F87]/70 shadow" />
        </div>
      )}

      {/* Navigation Hint Banner */}
      {showControlsHelp && (
        <div className="pointer-events-none absolute bottom-6 left-1/2 -translate-x-1/2 z-20">
          <div className="liquid-glass-dark text-white/90 rounded-full px-5 py-2.5 text-xs flex items-center gap-2.5 shadow-xl">
            <Compass className="w-4 h-4 text-[#FF8FB1]" />
            <span>
              <strong>WASD / Arrows</strong> to walk •{" "}
              <strong>Click & Drag or Enter Gallery</strong> to look around •{" "}
              <strong>Click any photo</strong> to inspect •{" "}
              <strong>ESC</strong> to release cursor
            </span>
          </div>
        </div>
      )}

      {/* Mobile Touch Look Surface (Right Half) */}
      <div
        className="md:hidden absolute inset-y-20 right-0 w-1/2 z-10 touch-none"
        onTouchStart={(e) => {
          const t = e.touches[0];
          lastTouchLookRef.current = { x: t.clientX, y: t.clientY };
        }}
        onTouchMove={(e) => {
          if (!lastTouchLookRef.current) return;
          const t = e.touches[0];
          lookDeltaRef.current.dx += (t.clientX - lastTouchLookRef.current.x) * 1.8;
          lookDeltaRef.current.dy += (t.clientY - lastTouchLookRef.current.y) * 1.8;
          lastTouchLookRef.current = { x: t.clientX, y: t.clientY };
        }}
        onTouchEnd={() => {
          lastTouchLookRef.current = null;
        }}
      />

      {/* Mobile Virtual Joystick (Bottom Left) */}
      <div
        className="md:hidden absolute bottom-6 left-6 z-20 w-28 h-28 rounded-full liquid-glass-dark flex items-center justify-center touch-none"
        onTouchStart={(e) => {
          const t = e.touches[0];
          joystickOriginRef.current = { x: t.clientX, y: t.clientY };
        }}
        onTouchMove={(e) => {
          if (!joystickOriginRef.current) return;
          const t = e.touches[0];
          const maxR = 38;
          const dx = t.clientX - joystickOriginRef.current.x;
          const dy = t.clientY - joystickOriginRef.current.y;
          const dist = Math.hypot(dx, dy);
          const clampedDist = Math.min(dist, maxR);
          const angle = Math.atan2(dy, dx);
          const kx = Math.cos(angle) * clampedDist;
          const ky = Math.sin(angle) * clampedDist;
          setKnobPos({ x: kx, y: ky });
          joystickRef.current = { x: kx / maxR, y: ky / maxR };
        }}
        onTouchEnd={() => {
          joystickOriginRef.current = null;
          setKnobPos({ x: 0, y: 0 });
          joystickRef.current = { x: 0, y: 0 };
        }}
      >
        <div
          style={{
            transform: `translate(${knobPos.x}px, ${knobPos.y}px)`,
          }}
          className="w-11 h-11 rounded-full bg-gradient-to-br from-[#FF8FB1] to-[#8B5CF6] shadow-lg border border-white/40"
        />
      </div>

      {/* Large Photograph Preview Modal */}
      {selectedPhotoIdx !== null && photoUrls[selectedPhotoIdx] && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 sm:p-8"
          onClick={() => setSelectedPhotoIdx(null)}
        >
          <div
            className="relative max-w-4xl w-full liquid-glass-dark rounded-3xl p-4 sm:p-6 flex flex-col items-center gap-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-full flex items-center justify-between text-white">
              <span className="font-serif text-xl sm:text-2xl">
                Memory {selectedPhotoIdx + 1} of {photoUrls.length}
              </span>
              <button
                onClick={() => setSelectedPhotoIdx(null)}
                className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition cursor-pointer"
                aria-label="Close preview"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="relative w-full max-h-[68vh] flex items-center justify-center overflow-hidden rounded-2xl bg-black/40">
              <img
                src={photoUrls[selectedPhotoIdx]}
                alt={`Memory ${selectedPhotoIdx + 1}`}
                className="max-h-[68vh] w-auto object-contain rounded-xl"
              />
            </div>

            <div className="w-full flex items-center justify-between pt-1">
              <button
                onClick={() =>
                  setSelectedPhotoIdx((prev) =>
                    prev !== null
                      ? (prev - 1 + photoUrls.length) % photoUrls.length
                      : 0
                  )
                }
                className="px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 text-white text-sm flex items-center gap-1.5 transition cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
                Previous
              </button>

              <button
                onClick={() => setSelectedPhotoIdx(null)}
                className="px-5 py-2 rounded-full bg-gradient-to-r from-[#FF4F87] to-[#8B5CF6] text-white text-sm font-semibold cursor-pointer"
              >
                Return to Gallery
              </button>

              <button
                onClick={() =>
                  setSelectedPhotoIdx((prev) =>
                    prev !== null ? (prev + 1) % photoUrls.length : 0
                  )
                }
                className="px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 text-white text-sm flex items-center gap-1.5 transition cursor-pointer"
              >
                Next
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
