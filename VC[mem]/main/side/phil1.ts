import {
  CarMission,
  DrivingMode,
  ExplosionType,
  Fade,
  MissionAudioSlot,
  PedType,
  PickupType,
  PlayerMood,
  ScriptSound,
  TextStyle,
  WeaponType,
} from '../../../.config/vc.enums.mts';
import { type CutsceneLine, type Vec3, loadModels, releaseModels, runMission } from '../../core/index.mts';
import { $ } from '../../utils';

interface TruckSpec {
  spawn: Vec3;
  hasGunner: boolean;
  weaponModel: number;
  audioSlot: MissionAudioSlot | null;
}

interface TruckSlot {
  car: Car;
  driver: Char;
  gunner: Char | null;
  box: ScriptObject;
  carBlip: Blip | null;
  gunBlip: Blip | null;
  pickup: Pickup | null;
  boxPos: Vec3;
  gunState: number;
  collected: boolean;
  knockedOff: boolean;
  noCarBlip: boolean;
  missionSet: boolean;
  gunnerAttacking: boolean;
  speechPlayed: boolean;
  weaponModel: number;
  audioSlot: MissionAudioSlot | null;
}

interface MopedSlot {
  moped: Car | null;
  driver: Char | null;
  dead: boolean;
  offMoped: boolean;
  bonusCap: number;
}

interface GunRunnerState {
  goals: number;
  gunsCollected: number;
  weaponsDropped: number;
  attackersActive: boolean;
  aliveAttackers: number;
  drivingLikeNutters: boolean;
  stuckPos: Vec3;
  fakePlayerCar: Car | null;
  grenadesPickup: Pickup | null;
}

const THREAT_GANG_HAITIAN = 256;
const THREAT_GANG_CUBAN = 128;
const THREAT_COP = 64;
const FACING_BACK = 2;
const CAR_COLOR_WHITE = 1;

const PHIL1_MODELS = [walton, WMYCR, FAGGIO, gunbox, PATRIOT, python, shotgspa, ingramsl, M60, uzi];

const PHIL1_CUTSCENE_LINES_BEFORE_BOOM: CutsceneLine[] = [
  { time: 2823, key: 'PHIL1_A' },
  { time: 3522, key: 'PHIL1_B' },
  { time: 5525, key: 'PHIL1_C' },
];

const PHIL1_CUTSCENE_LINES_AFTER_BOOM: CutsceneLine[] = [
  { time: 13868, key: 'PHIL1_O' },
  { time: 17669, key: 'PHIL1_D' },
  { time: 23022, key: 'PHIL1_E' },
  { time: 25871, key: 'PHIL1_F' },
  { time: 28447, key: 'PHIL1_G' },
  { time: 30702, key: 'PHIL1_H' },
  { time: 34919, key: 'PHIL1_I' },
  { time: 36645, key: 'PHIL1_J' },
  { time: 41023, key: 'PHIL1_K' },
  { time: 45336, key: 'PHIL1_L' },
  { time: 49603, key: 'PHIL1_M' },
  { time: 52389, key: 'PHIL1_N' },
];

const TRUCK_SPECS: TruckSpec[] = [
  { spawn: { x: -757.6, y: 23.9, z: 9.9 }, hasGunner: true, weaponModel: python, audioSlot: MissionAudioSlot.Slot1 },
  { spawn: { x: -763.6, y: 12.9, z: 9.9 }, hasGunner: false, weaponModel: shotgspa, audioSlot: null },
  { spawn: { x: -674.9, y: 788.4, z: 10.3 }, hasGunner: true, weaponModel: M60, audioSlot: MissionAudioSlot.Slot2 },
  { spawn: { x: -674.9, y: 777.1, z: 10.3 }, hasGunner: false, weaponModel: ingramsl, audioSlot: null },
];

const trucks: TruckSlot[] = [];
const mopeds: MopedSlot[] = [];

const runner: GunRunnerState = {
  goals: 0,
  gunsCollected: 0,
  weaponsDropped: 0,
  attackersActive: false,
  aliveAttackers: 0,
  drivingLikeNutters: false,
  stuckPos: { x: 0.0, y: 0.0, z: 0.0 },
  fakePlayerCar: null,
  grenadesPickup: null,
};

function resetPhil1State(): void {
  let i;

  trucks.length = 0;
  mopeds.length = 0;
  for (i = 0; i < 4; i++) {
    mopeds.push({ moped: null, driver: null, dead: true, offMoped: false, bonusCap: i === 3 ? 10 : 13 });
  }
  runner.goals = 0;
  runner.gunsCollected = 0;
  runner.weaponsDropped = 0;
  runner.attackersActive = false;
  runner.aliveAttackers = 0;
  runner.drivingLikeNutters = false;
  runner.stuckPos = { x: 0.0, y: 0.0, z: 0.0 };
  runner.fakePlayerCar = null;
  runner.grenadesPickup = null;
  $.first_time_trigger = 0;
}

async function playPhil1Cutscene(): Promise<void> {
  let lineIdx, line;

  Streaming.LoadSpecialCharacter(1, 'CSplay');
  Streaming.LoadSpecialCharacter(2, 'CSphil');
  Streaming.LoadSpecialModel(CUTOBJ01, 'expltrk');
  Streaming.LoadScene(-1099.62, 327.21, 10.23);
  Streaming.LoadAllModelsNow();

  while (
    !Streaming.HasSpecialCharacterLoaded(1) ||
    !Streaming.HasSpecialCharacterLoaded(2) ||
    !Streaming.HasModelLoaded(CUTOBJ01)
  ) {
    await asyncWait(0);
  }

  World.ClearArea(-1083.1, 321.1, 11.2, 300.0, true);
  Cutscene.Load('phil_1');
  Cutscene.SetOffset(-1099.62, 327.21, 10.23);
  Camera.SetNearClip(0.1);

  $.cs_player = CutsceneObject.Create(SPECIAL01);
  $.cs_player.setAnim('CSplay');
  $.cs_phil = CutsceneObject.Create(SPECIAL02);
  $.cs_phil.setAnim('CSphil');
  $.cs_expltrk = CutsceneObject.Create(CUTOBJ01);
  $.cs_expltrk.setAnim('expltrk');

  World.ClearArea(-1098.8, 342.6, 10.2, 1.0, true);
  $.player1.setCoordinates(-1098.8, 342.6, 10.2);
  $.player1.setHeading(265.8);

  Camera.DoFade(1500, Fade.In);
  World.SwitchRubbish(false);
  Streaming.Switch(true);
  Cutscene.Start();

  $.cs_time = Cutscene.GetTime();
  for (lineIdx = 0; lineIdx < PHIL1_CUTSCENE_LINES_BEFORE_BOOM.length; lineIdx++) {
    line = PHIL1_CUTSCENE_LINES_BEFORE_BOOM[lineIdx];
    while ($.cs_time < line.time) {
      await asyncWait(0);
      $.cs_time = Cutscene.GetTime();
    }
    Text.PrintNow(line.key, 10000, TextStyle.Middle);
  }

  while ($.cs_time < 8000) {
    await asyncWait(0);
    $.cs_time = Cutscene.GetTime();
  }
  if (!Cutscene.WasSkipped()) {
    Fx.AddExplosion(-1091.6, 327.6, 10.5, ExplosionType.Rocket);
    Fx.AddExplosion(-1091.6, 327.6, 10.5, ExplosionType.HeliBomb);
    Fx.AddExplosion(-1091.6, 327.6, 10.5, ExplosionType.Molotov);
    Fx.AddExplosion(-1091.6, 327.6, 10.5, ExplosionType.Heli);
  }

  for (lineIdx = 0; lineIdx < PHIL1_CUTSCENE_LINES_AFTER_BOOM.length; lineIdx++) {
    line = PHIL1_CUTSCENE_LINES_AFTER_BOOM[lineIdx];
    while ($.cs_time < line.time) {
      await asyncWait(0);
      $.cs_time = Cutscene.GetTime();
    }
    Text.PrintNow(line.key, 10000, TextStyle.Middle);
  }

  while ($.cs_time < 53589) {
    await asyncWait(0);
    $.cs_time = Cutscene.GetTime();
  }
  Text.ClearPrints();

  while ($.cs_time < 54400) {
    await asyncWait(0);
    $.cs_time = Cutscene.GetTime();
  }

  Camera.DoFade(1500, Fade.Out);
  Text.ClearPrints();
  while (Camera.GetFadingStatus()) {
    await asyncWait(0);
  }

  World.SwitchRubbish(true);
  Cutscene.Clear();
  Streaming.UnloadSpecialCharacter(1);
  Streaming.UnloadSpecialCharacter(2);
  Streaming.MarkModelAsNoLongerNeeded(CUTOBJ01);
  World.SetCarDensityMultiplier(1.0);
  World.SetPedDensityMultiplier(1.0);
}

function spawnTrucks(): void {
  let i, spec, car, driver, gunner, box;

  for (i = 0; i < TRUCK_SPECS.length; i++) {
    spec = TRUCK_SPECS[i];
    car = Car.Create(walton, spec.spawn.x, spec.spawn.y, spec.spawn.z);
    car.changeColor(CAR_COLOR_WHITE, CAR_COLOR_WHITE);
    car.setAvoidLevelTransitions(true);
    car.setWatertight(true);
    driver = Char.CreateInsideCar(car, PedType.CivMale, WMYCR);
    car.setCruiseSpeed(15.0);
    car.setDrivingStyle(DrivingMode.AvoidCars);
    car.wanderRandomly();
    car.setAvoidLevelTransitions(true);

    box = ScriptObject.Create(gunbox, spec.spawn.x, spec.spawn.y, spec.spawn.z);
    box.setCollision(false);

    gunner = null;
    if (spec.hasGunner) {
      gunner = Char.Create(PedType.Gang5, WMYCR, spec.spawn.x, spec.spawn.y, spec.spawn.z);
      gunner.setThreatSearch(THREAT_GANG_HAITIAN);
      gunner.setThreatSearch(THREAT_GANG_CUBAN);
      gunner.setThreatSearch(THREAT_COP);
      gunner.attachToCar(car, 0.0, -1.0, 0.9, FACING_BACK, 45.0, WeaponType.Uzi);
    }

    trucks.push({
      car,
      driver,
      gunner,
      box,
      carBlip: Blip.AddForCar(car),
      gunBlip: null,
      pickup: null,
      boxPos: { x: 0.0, y: 0.0, z: 0.0 },
      gunState: 2,
      collected: false,
      knockedOff: false,
      noCarBlip: false,
      missionSet: false,
      gunnerAttacking: false,
      speechPlayed: false,
      weaponModel: spec.weaponModel,
      audioSlot: spec.audioSlot,
    });
  }
}

function removeAllTruckBlips(): void {
  let i, slot;

  for (i = 0; i < trucks.length; i++) {
    slot = trucks[i];
    if (!Car.IsDead(slot.car)) {
      if (slot.carBlip) {
        slot.carBlip.remove();
        slot.carBlip = null;
      }
      slot.noCarBlip = true;
    }
  }
}

function dropCrateFromTruck(slot: TruckSlot, fromAliveTruck: boolean): void {
  slot.knockedOff = true;
  if (slot.collected) {
    return;
  }
  removeAllTruckBlips();
  if (fromAliveTruck) {
    slot.box.placeRelativeToCar(slot.car, 0.0, -2.0, 0.8);
  }
  slot.box.setCollision(true);
  slot.box.setDynamic(true);
  slot.box.addToVelocity(0.0, 0.0, 3.0);
  slot.gunBlip = Blip.AddForObject(slot.box);
  Text.PrintNow('PHI1_02', 7000, TextStyle.Middle);
  slot.gunState = 0;
}

function updateTruckLoadAndPickup(slot: TruckSlot): void {
  let health, coords, groundZ, i;

  if (!Car.IsDead(slot.car)) {
    if (slot.gunState === 2) {
      slot.box.placeRelativeToCar(slot.car, 0.0, -2.0, 0.3);
      health = slot.car.getHealth();
      if (health < 970 || $.player1.isInCar(slot.car) || slot.box.hasBeenDamaged()) {
        dropCrateFromTruck(slot, true);
      }
    }
    health = slot.car.getHealth();
    if (health < 300) {
      if (slot.gunner && !Char.IsDead(slot.gunner)) {
        slot.gunner.detachFromCar();
        if (!slot.gunnerAttacking) {
          slot.gunner.setObjKillPlayerAnyMeans($.player1);
          slot.gunnerAttacking = true;
        }
      }
      if (!Char.IsDead(slot.driver) && slot.driver.isInCar(slot.car)) {
        slot.driver.setObjLeaveCar(slot.car);
      }
    }
  } else if (slot.gunState === 2) {
    dropCrateFromTruck(slot, false);
  }

  if (!slot.collected && slot.gunState === 0) {
    if (!slot.box.hasBeenDamaged()) {
      coords = slot.box.getCoordinates();
      groundZ = World.GetGroundZFor3DCoord(coords.x, coords.y, coords.z);
      slot.boxPos.x = coords.x;
      slot.boxPos.y = coords.y;
      slot.boxPos.z = groundZ > 9.0 ? groundZ + 1.0 : coords.z;
    } else {
      slot.pickup = Pickup.Create(slot.weaponModel, PickupType.Once, slot.boxPos.x, slot.boxPos.y, slot.boxPos.z);
      if (slot.gunBlip) {
        slot.gunBlip.remove();
      }
      slot.gunBlip = Blip.AddForPickup(slot.pickup);
      slot.box.markAsNoLongerNeeded();
      slot.gunState = 1;
      runner.weaponsDropped++;
    }
  }

  if (!slot.collected && slot.gunState === 1 && slot.pickup && slot.pickup.hasBeenCollected()) {
    Sound.AddOneOffSound(0.0, 0.0, 0.0, ScriptSound.SoundPartMissionComplete);
    if (slot.gunBlip) {
      slot.gunBlip.remove();
      slot.gunBlip = null;
    }
    runner.gunsCollected++;
    runner.weaponsDropped--;
    slot.collected = true;
    slot.gunState = 0;
    if (runner.weaponsDropped === 0) {
      for (i = 0; i < trucks.length; i++) {
        trucks[i].noCarBlip = false;
      }
    }
  }

  if (slot.gunState !== 2 && slot.audioSlot !== null && !slot.speechPlayed) {
    Audio.PlayMissionAudio(slot.audioSlot);
    slot.speechPlayed = true;
  }

  if (runner.weaponsDropped === 0 && !Car.IsDead(slot.car)) {
    if ($.player1.isInCar(slot.car)) {
      if (slot.carBlip) {
        slot.carBlip.remove();
        slot.carBlip = null;
      }
    } else if (!slot.collected && !slot.noCarBlip) {
      if (slot.carBlip) {
        slot.carBlip.remove();
      }
      slot.carBlip = Blip.AddForCar(slot.car);
      slot.noCarBlip = true;
    }
  }
}

function updateTruckDrivingAndRecovery(slot: TruckSlot): void {
  let carCoords, playerCoords, dx, dy, dist, speed, node, i;

  if (Car.IsDead(slot.car) || Char.IsDead(slot.driver)) {
    return;
  }
  if (!slot.driver.isInCar(slot.car)) {
    slot.driver.setObjKillPlayerAnyMeans($.player1);
    return;
  }

  if (runner.drivingLikeNutters) {
    carCoords = slot.car.getCoordinates();
    playerCoords = $.player1.getCoordinates();
    dx = playerCoords.x - carCoords.x;
    dy = playerCoords.y - carCoords.y;
    dist = Math.sqrt(dx * dx + dy * dy);
    speed = 640.0 / dist;
    if (speed > 20.0) {
      speed = 20.0;
    }
    if (runner.attackersActive && speed < 20.0) {
      speed = 20.0;
    } else if (!runner.attackersActive && speed < 10.0) {
      speed = 10.0;
    }
    slot.car.setCruiseSpeed(speed);
  }

  if (slot.knockedOff) {
    if (!slot.missionSet) {
      slot.car.setMission(CarMission.RamPlayerClose);
      slot.missionSet = true;
    }
    if (!runner.drivingLikeNutters) {
      for (i = 0; i < trucks.length; i++) {
        if (!Car.IsDead(trucks[i].car)) {
          trucks[i].car.setDrivingStyle(DrivingMode.AvoidCars);
        }
      }
      runner.drivingLikeNutters = true;
    }
  }

  slot.car.setOnlyDamagedByPlayer(!$.player1.locateAnyMeansCar2D(slot.car, 80.0, 80.0, false));

  if (slot.car.locate3D(runner.stuckPos.x, runner.stuckPos.y, runner.stuckPos.z, 5.0, 5.0, 5.0, false)) {
    if (TIMERA > 4000 && !slot.car.isOnScreen()) {
      carCoords = slot.car.getCoordinates();
      node = Path.GetClosestCarNodeWithHeading(carCoords.x, carCoords.y, carCoords.z);
      if (
        !World.IsPointObscuredByAMissionEntity(node.nodeX, node.nodeY, node.nodeZ, 5.0, 5.0, 5.0) &&
        !Camera.IsPointOnScreen(node.nodeX, node.nodeY, node.nodeZ, 4.0)
      ) {
        slot.car.setCoordinates(node.nodeX, node.nodeY, node.nodeZ);
        slot.car.setHeading(node.angle);
        TIMERA = 0;
      }
    }
  }
  if (!slot.car.locate3D(runner.stuckPos.x, runner.stuckPos.y, runner.stuckPos.z, 4.0, 4.0, 4.0, false)) {
    carCoords = slot.car.getCoordinates();
    runner.stuckPos = { x: carCoords.x, y: carCoords.y, z: carCoords.z };
    TIMERA = 0;
  }

  if (slot.car.isUpsidedown() && slot.car.isStopped() && !slot.car.isOnScreen()) {
    slot.car.setUpsidedownNotDamaged(true);
    carCoords = slot.car.getCoordinates();
    node = Path.GetClosestCarNodeWithHeading(carCoords.x, carCoords.y, carCoords.z);
    if (!Camera.IsPointOnScreen(node.nodeX, node.nodeY, node.nodeZ, 3.0)) {
      slot.car.setCoordinates(node.nodeX, node.nodeY, node.nodeZ);
      slot.car.setHeading(node.angle);
      slot.car.setUpsidedownNotDamaged(false);
    }
  }
}

function spawnBackupMopeds(): void {
  let i, slot, inHaiti, spawnX, spawnY, moped, driver;

  inHaiti = $.player1.isInZone('HAITI');
  for (i = 0; i < mopeds.length; i++) {
    slot = mopeds[i];
    if (!slot.dead) {
      continue;
    }
    if (slot.moped) {
      slot.moped.markAsNoLongerNeeded();
    }
    if (slot.driver) {
      slot.driver.markAsNoLongerNeeded();
    }

    spawnX = inHaiti ? -679.5 : -984.7;
    spawnY = inHaiti ? 652.6 + i * 5.0 : -73.1 - i * 5.0;
    moped = Car.Create(FAGGIO, spawnX, spawnY, 9.9);
    if (inHaiti) {
      moped.setHeading(173.4);
    }
    driver = Char.CreateInsideCar(moped, PedType.CivMale, WMYCR);
    driver.giveWeapon(WeaponType.Uzi, 30000);
    moped.setOnlyDamagedByPlayer(true);
    moped.setMission(CarMission.BlockPlayerClose);
    moped.setDrivingStyle(DrivingMode.AvoidCars);

    slot.moped = moped;
    slot.driver = driver;
    slot.dead = false;
    runner.aliveAttackers++;
  }

  if ($.first_time_trigger === 0) {
    $.first_time_trigger = 1;
  }
}

function recoverOffMopedAttacker(slot: MopedSlot): void {
  let driver, coords, node, foundCar;

  if (!slot.offMoped || !slot.driver || Char.IsDead(slot.driver)) {
    return;
  }
  driver = slot.driver;
  coords = driver.getCoordinates();

  if ($.player1.locateAnyMeansChar2D(driver, 50.0, 50.0, false)) {
    if (!$.player1.locateAnyMeansChar2D(driver, 13.0, 13.0, false)) {
      if (slot.moped) {
        slot.moped.markAsNoLongerNeeded();
      }
      foundCar = World.GetRandomCarOfTypeInArea(
        coords.x - 20.0,
        coords.y - 20.0,
        coords.x + 20.0,
        coords.y + 20.0,
        -1
      ) as any;
      slot.moped = foundCar;
      if (+foundCar !== -1) {
        foundCar.lockDoors(1);
        foundCar.setCruiseSpeed(0.0);
        driver.setObjEnterCarAsDriver(foundCar);
        driver.setRunning(true);
      }
    }
  } else {
    node = Path.GetClosestCarNodeWithHeading(coords.x, coords.y, coords.z);
    if (
      !Camera.IsPointOnScreen(node.nodeX, node.nodeY, node.nodeZ, 3.0) &&
      !World.IsPointObscuredByAMissionEntity(node.nodeX, node.nodeY, node.nodeZ, 3.0, 3.0, 2.0)
    ) {
      if (slot.moped) {
        slot.moped.markAsNoLongerNeeded();
      }
      slot.moped = Car.Create(FAGGIO, node.nodeX, node.nodeY, node.nodeZ);
      slot.moped.setHeading(node.angle);
      if (!driver.isInAnyCar()) {
        driver.warpIntoCar(slot.moped);
      }
    }
  }

  if (slot.moped && !Car.IsDead(slot.moped) && !Char.IsDead(driver) && driver.isInCar(slot.moped)) {
    slot.moped.setMission(CarMission.BlockPlayerClose);
    slot.moped.setDrivingStyle(DrivingMode.AvoidCars);
    slot.offMoped = false;
  }
}

function updateBackupMoped(slot: MopedSlot): void {
  let playerCoords, mopedCoords, node;

  if (!slot.driver || Char.IsDead(slot.driver)) {
    runner.aliveAttackers--;
    if (!Game.IsGerman() && $.killing_bonus < slot.bonusCap && $.first_time_trigger === 1) {
      Text.PrintWithNumberBig('BONUS', 100, 1000, TextStyle.Middle);
      Sound.AddOneOffSound(0.0, 0.0, 0.0, ScriptSound.SoundPartMissionComplete);
      $.player1.addScore(100);
      $.killing_bonus++;
    }
    if (slot.driver) slot.driver.markAsNoLongerNeeded();
    if (slot.moped) slot.moped.markAsNoLongerNeeded();
    slot.dead = true;
    return;
  }

  if (slot.moped && !Car.IsDead(slot.moped) && slot.driver.isInCar(slot.moped)) {
    if (slot.offMoped) {
      slot.moped.setMission(CarMission.BlockPlayerClose);
      slot.moped.setDrivingStyle(DrivingMode.AvoidCars);
      slot.offMoped = false;
    }

    if ($.player1.isInAnyCar()) {
      playerCoords = $.player1.getCoordinates();
      if (slot.moped.locate2D(playerCoords.x, playerCoords.y, 12.0, 12.0, false)) {
        slot.moped.setCruiseSpeed(0.0);
        slot.driver.setObjLeaveCar(slot.moped);
      } else if (slot.moped.locate2D(playerCoords.x, playerCoords.y, 14.0, 14.0, false)) {
        slot.moped.setCruiseSpeed(1.0);
      } else if (slot.moped.locate2D(playerCoords.x, playerCoords.y, 15.0, 15.0, false)) {
        slot.moped.setCruiseSpeed(2.0);
      } else if (slot.moped.locate2D(playerCoords.x, playerCoords.y, 18.0, 18.0, false)) {
        slot.moped.setCruiseSpeed(3.0);
      } else if (slot.moped.locate2D(playerCoords.x, playerCoords.y, 20.0, 20.0, false)) {
        slot.moped.setCruiseSpeed(4.0);
      } else {
        slot.moped.setCruiseSpeed(40.0);
      }
    } else if ($.player1.locateAnyMeansChar2D(slot.driver, 13.0, 13.0, false)) {
      slot.driver.setObjKillPlayerOnFoot($.player1);
    } else {
      slot.moped.setCruiseSpeed(40.0);
    }

    if (!Car.IsDead(slot.moped)) {
      if (slot.moped.locate3D(runner.stuckPos.x, runner.stuckPos.y, runner.stuckPos.z, 5.0, 5.0, 5.0, false)) {
        if (TIMERA > 4000 && !slot.moped.isOnScreen()) {
          mopedCoords = slot.moped.getCoordinates();
          node = Path.GetClosestCarNodeWithHeading(mopedCoords.x, mopedCoords.y, mopedCoords.z);
          if (
            !Camera.IsPointOnScreen(node.nodeX, node.nodeY, node.nodeZ, 3.0) &&
            !World.IsPointObscuredByAMissionEntity(node.nodeX, node.nodeY, node.nodeZ, 3.0, 3.0, 2.0)
          ) {
            slot.moped.setCoordinates(node.nodeX, node.nodeY, node.nodeZ);
            slot.moped.setHeading(node.angle);
            TIMERA = 0;
          }
        }
      }
      if (!slot.moped.locate3D(runner.stuckPos.x, runner.stuckPos.y, runner.stuckPos.z, 4.0, 4.0, 4.0, false)) {
        mopedCoords = slot.moped.getCoordinates();
        runner.stuckPos = { x: mopedCoords.x, y: mopedCoords.y, z: mopedCoords.z };
        TIMERA = 0;
      }
    }
  } else {
    if (slot.moped) {
      slot.moped.markAsNoLongerNeeded();
    }
    if ($.player1.locateAnyMeansChar2D(slot.driver, 13.0, 13.0, false)) {
      if (slot.moped && !Car.IsDead(slot.moped)) {
        slot.driver.setObjKillPlayerOnFoot($.player1);
      }
    } else {
      slot.offMoped = true;
      recoverOffMopedAttacker(slot);
    }
  }
}

async function runGunRunnerLoop(): Promise<void> {
  let i, slot, allDead;

  while (true) {
    await asyncWait(0);

    if (runner.grenadesPickup && runner.grenadesPickup.hasBeenCollected() && $.bomb_help_flag === 0) {
      Text.PrintHelp('PHI1_HP');
      $.bomb_help_flag = 1;
    }

    if (runner.goals === 0) {
      if (runner.gunsCollected === 4) {
        for (i = 0; i < trucks.length; i++) {
          slot = trucks[i];
          if (!Car.IsDead(slot.car)) {
            if (slot.carBlip) {
              slot.carBlip.remove();
            }
            slot.carBlip = Blip.AddForCar(slot.car);
          }
        }
        Text.PrintNow('PHI1_04', 11000, TextStyle.Middle);
        runner.goals = 1;
      }

      for (i = 0; i < trucks.length; i++) {
        updateTruckLoadAndPickup(trucks[i]);
      }

      if (trucks[0].knockedOff || trucks[1].knockedOff || trucks[2].knockedOff || trucks[3].knockedOff) {
        if (runner.fakePlayerCar) {
          runner.fakePlayerCar.markAsNoLongerNeeded();
        }
        if (trucks[0].gunner && !Char.IsDead(trucks[0].gunner)) {
          trucks[0].gunner.setObjKillPlayerAnyMeans($.player1);
        }
        if (trucks[2].gunner && !Char.IsDead(trucks[2].gunner)) {
          trucks[2].gunner.setObjKillPlayerAnyMeans($.player1);
        }
        runner.drivingLikeNutters = true;
      }
    }

    for (i = 0; i < trucks.length; i++) {
      updateTruckDrivingAndRecovery(trucks[i]);
    }

    if (runner.gunsCollected === 2 && !runner.attackersActive) {
      Text.Print('PHI1_03', 7000, TextStyle.Middle);
      runner.attackersActive = true;
    }
    if (runner.attackersActive) {
      if (runner.aliveAttackers === 4) {
        for (i = 0; i < mopeds.length; i++) {
          updateBackupMoped(mopeds[i]);
        }
      } else {
        spawnBackupMopeds();
      }
    }

    allDead = true;
    for (i = 0; i < trucks.length; i++) {
      slot = trucks[i];
      if (Car.IsDead(slot.car)) {
        if (slot.gunner && !Char.IsDead(slot.gunner)) {
          slot.gunner.detachFromCar();
          slot.gunner.explodeHead();
        }
        if (slot.carBlip) {
          slot.carBlip.remove();
          slot.carBlip = null;
        }
        slot.car.markAsNoLongerNeeded();
        runner.drivingLikeNutters = true;
      } else {
        allDead = false;
        slot.car.freezePositionAndDontLoadCollision(!$.player1.locateAnyMeansCar2D(slot.car, 200.0, 200.0, false));
      }

      if (slot.gunner) {
        if (!Char.IsDead(slot.gunner) && $.player1.isInCar(slot.car)) {
          slot.gunner.detachFromCar();
          if (!slot.gunnerAttacking) {
            slot.gunner.setObjKillPlayerAnyMeans($.player1);
            slot.gunnerAttacking = true;
          }
        } else if (Char.IsDead(slot.gunner)) {
          slot.gunner.detachFromCar();
          slot.gunner.markAsNoLongerNeeded();
        }
      }
      if (Char.IsDead(slot.driver)) {
        slot.driver.markAsNoLongerNeeded();
      }
    }

    if (runner.goals === 1 && allDead) {
      Text.ClearPrints();
      if ($.phil_contact_blip) {
        $.phil_contact_blip.remove();
      }
      $.flag_phil_mission1_passed = 1;
      return;
    }
  }
}

async function runPhil1Body(): Promise<void> {
  Text.ClearThisPrint('M_FAIL');
  resetPhil1State();
  await playPhil1Cutscene();

  Camera.SetFadingColor(0, 0, 0);
  await asyncWait(500);
  Camera.SetBehindPlayer();
  $.player1.setMood(PlayerMood.Calm, 60000);

  Audio.LoadMissionAudio(MissionAudioSlot.Slot1, 'PHIL1_2' as any);
  Audio.LoadMissionAudio(MissionAudioSlot.Slot2, 'PHIL1_3' as any);
  await loadModels(...PHIL1_MODELS);
  while (!Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot1) || !Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot2)) {
    await asyncWait(0);
  }

  Text.PrintNow('PHI1_01', 11000, TextStyle.Middle);
  Char.SetEnterCarRangeMultiplier(3.0);

  runner.fakePlayerCar = Car.Create(PATRIOT, -1073.4, 325.3, 10.2);
  runner.fakePlayerCar.setHeading(259.7);
  runner.grenadesPickup = Pickup.CreateWithAmmo(bomb, PickupType.Once, 15, -1058.6, 325.9, 11.2);

  Camera.DoFade(1500, Fade.In);
  spawnTrucks();
  await runGunRunnerLoop();
}

function cleanupPhil1(): void {
  let i, slot;

  if (runner.grenadesPickup && !runner.grenadesPickup.hasBeenCollected()) {
    runner.grenadesPickup.remove();
  }
  for (i = 0; i < trucks.length; i++) {
    slot = trucks[i];
    if (slot.carBlip) slot.carBlip.remove();
    if (slot.gunBlip) slot.gunBlip.remove();
    slot.box.delete();
    if (slot.pickup) slot.pickup.remove();
  }
  releaseModels(...PHIL1_MODELS);
  $.timer_mobile_start = Clock.GetGameTimer();
}

export default async function () {
  await runMission(
    {
      name: 'side/phil1.ts',
      textTable: 'PHIL1',
      passedKey: 'PHIL_1',
      reward: 2000,
      progress: 1,
      dropoff: { x: -1004.5, y: 311.1, z: 9.9, heading: 155.7 },
    },
    runPhil1Body,
    cleanupPhil1
  );
}
