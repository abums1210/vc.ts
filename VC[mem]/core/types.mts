/** 2D coordinate vector. */
export interface Vec2 {
  x: number;
  y: number;
}

/** 3D coordinate vector. */
export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

/** 3D coordinate with facing heading (degrees). */
export interface Transform extends Vec3 {
  heading: number;
}

/** Axis-aligned 3D bounding box. */
export interface Box3 {
  min: Vec3;
  max: Vec3;
}

/** Construct a Vec2. */
export function vec2(x: number, y: number): Vec2 {
  return { x, y };
}

/** Construct a Vec3. */
export function vec3(x: number, y: number, z: number): Vec3 {
  return { x, y, z };
}

/** Construct a Transform. */
export function transform(x: number, y: number, z: number, heading: number): Transform {
  return { x, y, z, heading };
}

/** Return a Vec3 offset by (dx, dy, dz). */
export function offsetVec3(v: Vec3, dx: number, dy: number, dz: number): Vec3 {
  return { x: v.x + dx, y: v.y + dy, z: v.z + dz };
}

/** Euclidean 2D distance between two points. */
export function dist2D(a: Vec2, b: Vec2): number {
  let dx: number, dy: number;
  dx = b.x - a.x;
  dy = b.y - a.y;
  return Math.sqrt(dx * dx + dy * dy);
}

/** Euclidean 3D distance between two points. */
export function dist3D(a: Vec3, b: Vec3): number {
  let dx: number, dy: number, dz: number;
  dx = b.x - a.x;
  dy = b.y - a.y;
  dz = b.z - a.z;
  return Math.sqrt(dx * dx + dy * dy + dz * dz);
}
