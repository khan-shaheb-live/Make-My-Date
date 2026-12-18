export interface WallSegment {
  id: string;
  x: number;
  z: number;
  width: number;
  depth: number;
  height: number;
}

export interface PhotoSlot {
  index: number;
  roomIndex: number;
  position: [number, number, number];
  rotationY: number;
}

export interface RoomSpec {
  index: number;
  name: string;
  centerZ: number;
  width: number;
  depth: number;
  height: number;
}

export interface GalleryLayout {
  rooms: RoomSpec[];
  walls: WallSegment[];
  photoSlots: PhotoSlot[];
  spawnPosition: [number, number, number];
  proposalPortalPosition: [number, number, number];
  totalDepth: number;
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

/**
 * Generates a realistic, walkable multi-room museum floorplan
 * tailored to 5, 10, 15, 20, or 25 photographs.
 */
export function generateGalleryLayout(photoCount: number): GalleryLayout {
  const roomCount = Math.max(1, Math.min(5, Math.ceil(photoCount / 5)));
  const roomWidth = 10.4;
  const roomDepth = 11.2;
  const roomHeight = 4.4;
  const wallThickness = 0.35;
  const doorwayWidth = 3.4;
  const corridorDepth = 2.4;

  const rooms: RoomSpec[] = [];
  const walls: WallSegment[] = [];
  const photoSlots: PhotoSlot[] = [];

  const roomNames = [
    "Atrium of Beginnings",
    "Hall of Golden Moments",
    "Salon of Quiet Joy",
    "Gallery of Dreams",
    "Sanctuary of Forever",
  ];

  // Entrance back wall (behind player at z = +roomDepth/2)
  const firstCenterZ = 0;
  walls.push({
    id: "entrance-back-wall",
    x: 0,
    z: firstCenterZ + roomDepth / 2,
    width: roomWidth,
    depth: wallThickness,
    height: roomHeight,
  });

  let currentCenterZ = firstCenterZ;

  for (let r = 0; r < roomCount; r++) {
    const centerZ = currentCenterZ;
    rooms.push({
      index: r,
      name: roomNames[r] || `Exhibition Room ${r + 1}`,
      centerZ,
      width: roomWidth,
      depth: roomDepth,
      height: roomHeight,
    });

    const halfW = roomWidth / 2;
    const halfD = roomDepth / 2;

    // Left & Right outer walls of room
    walls.push({
      id: `room-${r}-left`,
      x: -halfW,
      z: centerZ,
      width: wallThickness,
      depth: roomDepth,
      height: roomHeight,
    });
    walls.push({
      id: `room-${r}-right`,
      x: halfW,
      z: centerZ,
      width: wallThickness,
      depth: roomDepth,
      height: roomHeight,
    });

    // 5 curated photo slots per room:
    // 2 on left wall, 2 on right wall, 1 feature wall or 5th slot
    // For the last room, the far center hosts the Proposal Portal,
    // so the 5th photo goes on a dedicated inner partition or front-left flank.
    const wallOffset = halfW - wallThickness / 2 - 0.04;
    const slotY = 1.95;

    photoSlots.push(
      // Left wall (facing +X)
      {
        index: photoSlots.length,
        roomIndex: r,
        position: [-wallOffset, slotY, centerZ + 2.5],
        rotationY: Math.PI / 2,
      },
      {
        index: photoSlots.length + 1,
        roomIndex: r,
        position: [-wallOffset, slotY, centerZ - 2.3],
        rotationY: Math.PI / 2,
      },
      // Right wall (facing -X)
      {
        index: photoSlots.length + 2,
        roomIndex: r,
        position: [wallOffset, slotY, centerZ + 2.5],
        rotationY: -Math.PI / 2,
      },
      {
        index: photoSlots.length + 3,
        roomIndex: r,
        position: [wallOffset, slotY, centerZ - 2.3],
        rotationY: -Math.PI / 2,
      }
    );

    if (r < roomCount - 1) {
      // Partition wall with centered doorway leading to corridor
      const sideWallWidth = (roomWidth - doorwayWidth) / 2;
      const partitionZ = centerZ - halfD;

      walls.push({
        id: `room-${r}-exit-left`,
        x: -halfW + sideWallWidth / 2,
        z: partitionZ,
        width: sideWallWidth,
        depth: wallThickness,
        height: roomHeight,
      });
      walls.push({
        id: `room-${r}-exit-right`,
        x: halfW - sideWallWidth / 2,
        z: partitionZ,
        width: sideWallWidth,
        depth: wallThickness,
        height: roomHeight,
      });

      // Place 5th photo of this room on the left partition facing the visitor (+Z)
      photoSlots.push({
        index: photoSlots.length,
        roomIndex: r,
        position: [-halfW + sideWallWidth * 0.5, slotY, partitionZ + wallThickness / 2 + 0.04],
        rotationY: 0,
      });

      // Corridor side walls connecting to next room
      const corridorCenterZ = partitionZ - corridorDepth / 2;
      walls.push({
        id: `corridor-${r}-left`,
        x: -doorwayWidth / 2,
        z: corridorCenterZ,
        width: wallThickness,
        depth: corridorDepth,
        height: roomHeight,
      });
      walls.push({
        id: `corridor-${r}-right`,
        x: doorwayWidth / 2,
        z: corridorCenterZ,
        width: wallThickness,
        depth: corridorDepth,
        height: roomHeight,
      });

      // Next room entrance partition
      const nextEntranceZ = partitionZ - corridorDepth;
      walls.push({
        id: `room-${r + 1}-entry-left`,
        x: -halfW + sideWallWidth / 2,
        z: nextEntranceZ,
        width: sideWallWidth,
        depth: wallThickness,
        height: roomHeight,
      });
      walls.push({
        id: `room-${r + 1}-entry-right`,
        x: halfW - sideWallWidth / 2,
        z: nextEntranceZ,
        width: sideWallWidth,
        depth: wallThickness,
        height: roomHeight,
      });

      currentCenterZ = nextEntranceZ - halfD;
    } else {
      // Final room back wall
      const backZ = centerZ - halfD;
      walls.push({
        id: "final-back-wall",
        x: 0,
        z: backZ,
        width: roomWidth,
        depth: wallThickness,
        height: roomHeight,
      });

      // 5th photo on the back-left of the final wall (leaving center clear for Proposal Portal)
      photoSlots.push({
        index: photoSlots.length,
        roomIndex: r,
        position: [-3.1, slotY, backZ + wallThickness / 2 + 0.04],
        rotationY: 0,
      });
    }
  }

  const lastRoom = rooms[rooms.length - 1];
  const minZ = lastRoom.centerZ - roomDepth / 2;
  const maxZ = firstCenterZ + roomDepth / 2;

  return {
    rooms,
    walls,
    photoSlots: photoSlots.slice(0, photoCount),
    spawnPosition: [0, 1.65, firstCenterZ + roomDepth / 2 - 1.8],
    proposalPortalPosition: [0, 1.9, minZ + 0.55],
    totalDepth: maxZ - minZ,
    minX: -roomWidth / 2,
    maxX: roomWidth / 2,
    minZ,
    maxZ,
  };
}
