import { BlipDisplay, PedType, PickupType, RadarSprite } from '../../.config/vc.enums.mts';
import { type Transform, type Vec3 } from './types.mts';

/** Clear peds/vehicles/particles around a Vec3. */
export function clearArea(pos: Vec3, radius: number, clearParticles = true): void {
  World.ClearArea(pos.x, pos.y, pos.z, radius, clearParticles);
}

/** Place and orient the player at a Transform. */
export function setPlayerTransform(player: Player, pos: Transform): void {
  player.setCoordinates(pos.x, pos.y, pos.z);
  player.setHeading(pos.heading);
}

/** Check if the player is on foot within a 3D radius around a Vec3. */
export function locatePlayerOnFoot(player: Player, pos: Vec3, radius: Vec3, sphere = false): boolean {
  return player.locateOnFoot3D(pos.x, pos.y, pos.z, radius.x, radius.y, radius.z, sphere);
}

/** Check if the player is on foot or in a vehicle within a 3D radius around a Vec3. */
export function locatePlayerAnyMeans(player: Player, pos: Vec3, radius: Vec3, sphere = false): boolean {
  return player.locateAnyMeans3D(pos.x, pos.y, pos.z, radius.x, radius.y, radius.z, sphere);
}

/** Spawn a ped at a Transform with its heading applied. */
export function spawnPed(pedType: PedType | number, model: number, pos: Transform): Char {
  let ped: Char;
  ped = Char.Create(pedType, model, pos.x, pos.y, pos.z);
  ped.setHeading(pos.heading);
  return ped;
}

/** Spawn a vehicle at a Transform with its heading applied. */
export function spawnVehicle(model: number, pos: Transform): Car {
  let car: Car;
  car = Car.Create(model, pos.x, pos.y, pos.z);
  car.setHeading(pos.heading);
  return car;
}

/** Create a pickup at a Vec3. */
export function createPickupAt(model: number, type: PickupType | number, pos: Vec3): Pickup {
  return Pickup.Create(model, type, pos.x, pos.y, pos.z);
}

/** Create a script object without offset at a Vec3, optionally marking dontRemove. */
export function createObjectAt(model: number, pos: Vec3, dontRemove = false): ScriptObject {
  let obj: ScriptObject;
  obj = ScriptObject.CreateNoOffset(model, pos.x, pos.y, pos.z);
  if (dontRemove) {
    obj.dontRemove();
  }
  return obj;
}

/** Add a radar sprite blip for a contact point at a Vec3. */
export function addContactBlip(pos: Vec3, sprite: RadarSprite | number): Blip {
  return Blip.AddSpriteForContactPoint(pos.x, pos.y, pos.z, sprite);
}

/** Add a short-range radar sprite blip for a contact point at a Vec3. */
export function addShortRangeContactBlip(pos: Vec3, sprite: RadarSprite | number, display?: BlipDisplay): Blip {
  let blip: Blip;
  blip = Blip.AddShortRangeSpriteForContactPoint(pos.x, pos.y, pos.z, sprite);
  if (display !== undefined) {
    blip.changeDisplay(display);
  }
  return blip;
}

/** Add a standard coord blip at a Vec3. */
export function addCoordBlip(pos: Vec3): Blip {
  return Blip.AddForCoord(pos.x, pos.y, pos.z);
}
