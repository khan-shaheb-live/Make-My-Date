"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { PointerLockControls } from "@react-three/drei";
import { GalleryLayout, WallSegment } from "@/lib/gallery-layout";

interface PlayerControllerProps {
  layout: GalleryLayout;
  isActive: boolean;
  isModalOpen: boolean;
  pointerLocked: boolean;
  onPointerLockChange: (locked: boolean) => void;
  joystickRef: React.MutableRefObject<{ x: number; y: number }>;
  lookDeltaRef: React.MutableRefObject<{ dx: number; dy: number }>;
  resetCounter: number;
  onRoomChange?: (roomIndex: number) => void;
}

const PLAYER_RADIUS = 0.48;
const EYE_HEIGHT = 1.65;
const MOVE_SPEED = 4.2;

function collidesWithWalls(
  x: number,
  z: number,
  walls: WallSegment[]
): boolean {
  for (const w of walls) {
    const halfW = w.width / 2 + PLAYER_RADIUS;
    const halfD = w.depth / 2 + PLAYER_RADIUS;
    if (
      x > w.x - halfW &&
      x < w.x + halfW &&
      z > w.z - halfD &&
      z < w.z + halfD
    ) {
      return true;
    }
  }
  return false;
}

export function PlayerController({
  layout,
  isActive,
  isModalOpen,
  onPointerLockChange,
  joystickRef,
  lookDeltaRef,
  resetCounter,
  onRoomChange,
}: PlayerControllerProps) {
  const { camera } = useThree();
  const keysRef = useRef<Record<string, boolean>>({});
  const yawRef = useRef(0);
  const pitchRef = useRef(0);
  const lastRoomRef = useRef(0);

  // Initialize / Reset camera view
  useEffect(() => {
    camera.position.set(...layout.spawnPosition);
    yawRef.current = 0;
    pitchRef.current = 0;
    camera.rotation.order = "YXZ";
    camera.rotation.set(0, 0, 0);
  }, [camera, layout.spawnPosition, resetCounter]);

  // Keyboard listeners (WASD + Arrow keys)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      keysRef.current[e.code] = true;
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keysRef.current[e.code] = false;
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, []);

  useFrame((_, delta) => {
    if (!isActive || isModalOpen) return;

    const dt = Math.min(delta, 0.05);

    // Apply touch / drag look delta if any
    if (lookDeltaRef.current.dx !== 0 || lookDeltaRef.current.dy !== 0) {
      const euler = new THREE.Euler(0, 0, 0, "YXZ");
      euler.setFromQuaternion(camera.quaternion);
      euler.y -= lookDeltaRef.current.dx * 0.0045;
      euler.x = Math.max(
        -Math.PI / 2.4,
        Math.min(Math.PI / 2.4, euler.x - lookDeltaRef.current.dy * 0.0045)
      );
      camera.quaternion.setFromEuler(euler);
      lookDeltaRef.current.dx = 0;
      lookDeltaRef.current.dy = 0;
    }

    const keys = keysRef.current;
    let forward = 0;
    let strafe = 0;

    if (keys["KeyW"] || keys["ArrowUp"]) forward += 1;
    if (keys["KeyS"] || keys["ArrowDown"]) forward -= 1;
    if (keys["KeyD"] || keys["ArrowRight"]) strafe += 1;
    if (keys["KeyA"] || keys["ArrowLeft"]) strafe -= 1;

    // Combine with mobile virtual joystick
    if (Math.abs(joystickRef.current.y) > 0.05) {
      forward -= joystickRef.current.y;
    }
    if (Math.abs(joystickRef.current.x) > 0.05) {
      strafe += joystickRef.current.x;
    }

    if (forward !== 0 || strafe !== 0) {
      const forwardVec = new THREE.Vector3(0, 0, -1).applyQuaternion(
        camera.quaternion
      );
      forwardVec.y = 0;
      forwardVec.normalize();

      const rightVec = new THREE.Vector3(1, 0, 0).applyQuaternion(
        camera.quaternion
      );
      rightVec.y = 0;
      rightVec.normalize();

      const moveDir = new THREE.Vector3()
        .addScaledVector(forwardVec, forward)
        .addScaledVector(rightVec, strafe);

      if (moveDir.lengthSq() > 1) {
        moveDir.normalize();
      }

      const step = MOVE_SPEED * dt;
      const nextX = camera.position.x + moveDir.x * step;
      const nextZ = camera.position.z + moveDir.z * step;

      // Slide along X and Z independently to prevent corner sticking
      if (!collidesWithWalls(nextX, camera.position.z, layout.walls)) {
        camera.position.x = nextX;
      }
      if (!collidesWithWalls(camera.position.x, nextZ, layout.walls)) {
        camera.position.z = nextZ;
      }
    }

    camera.position.y = EYE_HEIGHT;

    // Track current room
    if (onRoomChange) {
      let closestRoom = 0;
      let minDist = Infinity;
      for (const room of layout.rooms) {
        const d = Math.abs(camera.position.z - room.centerZ);
        if (d < minDist) {
          minDist = d;
          closestRoom = room.index;
        }
      }
      if (closestRoom !== lastRoomRef.current) {
        lastRoomRef.current = closestRoom;
        onRoomChange(closestRoom);
      }
    }
  });

  return (
    <PointerLockControls
      onLock={() => onPointerLockChange(true)}
      onUnlock={() => onPointerLockChange(false)}
    />
  );
}
