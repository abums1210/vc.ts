import {
  DrivingMode,
  Fade,
  Interior,
  PedStat,
  PedType,
  PlayerMood,
  TextStyle,
  WeaponType,
} from '../../../.config/vc.enums.mts';
import { type CutsceneLine, type Vec3, loadModels, releaseModels, runMission } from '../../core/index.mts';
import { $, FAIL } from '../../utils';

interface FighterSpawn {
  model: number;
  pos: Vec3;
}

interface Ambush2Spawn {
  model: number;
  pos: Vec3;
  hasKatana: boolean;
  initialTargetIdx: number;
}

interface FighterSlot {
  ped: Char;
  blip: Blip | null;
  target: Char | null;
  gotAi: boolean;
  dead: boolean;
}

interface Ambush1Slot {
  ped: Char;
  blip: Blip | null;
  target: Char | null;
  inPosition: boolean;
  dead: boolean;
  initialTargetIdx: number;
}

interface Ambush2Slot {
  ped: Char;
  blip: Blip | null;
  target: Char | null;
  stage: number;
  dead: boolean;
  initialTargetIdx: number;
}

interface BattleState {
  frameCounter: number;
  pedsWithAi: number;
  deadCubans: number;
  deadHaitians: number;
  allPedsCanDie: boolean;
  roofBlipCleared: boolean;
  playerSpotted: boolean;
  playerSpottedMelee: boolean;
  playerWarned: boolean;
  ambush1Created: boolean;
  ambush2Created: boolean;
  truck1Dead: boolean;
  truck1InPosition: boolean;
  roofBlip: Blip | null;
  roofSphere: Sphere | null;
  truck1: Car | null;
}

const THREAT_GANG_HAITIAN = 256;

const HAIT3_MODELS = [HNa, HNb, CBa, CBb, 7 /* SNIPER */, BURRITO, KATANA];

const ROOF_POS: Vec3 = { x: -892.59, y: 75.3, z: 15.4 };
const FIGHT1_POS: Vec3 = { x: -899.655, y: 44.99, z: 9.076 };
const TRUCK1_START: Vec3 = { x: -924.912, y: 35.082, z: 9.54 };
const TRUCK1_DEST: Vec3 = { x: -896.317, y: 34.08, z: 9.54 };

const HAIT3_CUTSCENE_LINES: CutsceneLine[] = [
  { time: 1734, key: 'HAM3_A' },
  { time: 6820, key: 'HAM3_B' },
  { time: 9485, key: 'HAM3_C' },
  { time: 11125, key: 'HAM3_D' },
  { time: 12511, key: 'HAM3_E' },
  { time: 15894, key: 'HAM3_F' },
  { time: 19040, key: 'HAM3_G' },
  { time: 20758, key: 'HAM3_H' },
  { time: 23591, key: 'HAM3_I' },
  { time: 28128, key: 'HAM3_J' },
  { time: 32020, key: 'HAM3_K' },
  { time: 37941, key: 'HAM3_L' },
];

const CUBAN_SPAWNS: FighterSpawn[] = [
  { model: CBa, pos: { x: -886.519, y: 41.28, z: 10.55 } },
  { model: CBb, pos: { x: -885.463, y: 42.655, z: 9.23 } },
  { model: CBa, pos: { x: -905.0, y: 51.6, z: 8.89 } },
  { model: CBb, pos: { x: -906.26, y: 49.95, z: 9.02 } },
  { model: CBa, pos: { x: -911.6, y: 52.28, z: 9.57 } },
  { model: CBb, pos: { x: -908.0, y: 52.4, z: 9.24 } },
  { model: CBa, pos: { x: -906.214, y: 43.41, z: 9.54 } },
  { model: CBb, pos: { x: -906.01, y: 45.03, z: 9.41 } },
  { model: CBa, pos: { x: -895.35, y: 42.26, z: 9.61 } },
  { model: CBb, pos: { x: -894.96, y: 44.63, z: 9.43 } },
];

const HAITIAN_SPAWNS: FighterSpawn[] = [
  { model: HNa, pos: { x: -888.798, y: 41.597, z: 9.52 } },
  { model: HNb, pos: { x: -887.58, y: 43.48, z: 9.15 } },
  { model: HNa, pos: { x: -906.13, y: 47.765, z: 9.19 } },
  { model: HNb, pos: { x: -903.61, y: 46.14, z: 9.32 } },
  { model: HNa, pos: { x: -911.57, y: 50.46, z: 9.57 } },
  { model: HNb, pos: { x: -908.85, y: 49.48, z: 9.41 } },
  { model: HNa, pos: { x: -901.19, y: 42.7, z: 9.61 } },
  { model: HNb, pos: { x: -899.254, y: 44.676, z: 9.43 } },
  { model: HNa, pos: { x: -886.33, y: 43.7, z: 9.05 } },
  { model: HNb, pos: { x: -886.68, y: 41.4, z: 9.51 } },
];

const AMBUSH2_SPAWNS: Ambush2Spawn[] = [
  { model: CBa, pos: { x: -862.426, y: 59.084, z: 8.38 }, hasKatana: false, initialTargetIdx: 6 },
  { model: CBb, pos: { x: -864.075, y: 59.57, z: 8.38 }, hasKatana: false, initialTargetIdx: 5 },
  { model: CBa, pos: { x: -865.799, y: 60.488, z: 8.38 }, hasKatana: true, initialTargetIdx: 4 },
  { model: CBb, pos: { x: -868.311, y: 61.519, z: 8.38 }, hasKatana: false, initialTargetIdx: 3 },
  { model: CBa, pos: { x: -870.435, y: 62.566, z: 8.38 }, hasKatana: false, initialTargetIdx: 2 },
  { model: CBb, pos: { x: -872.876, y: 63.476, z: 8.38 }, hasKatana: false, initialTargetIdx: 1 },
];

const cubans: FighterSlot[] = [];
const haitians: FighterSlot[] = [];
const ambush1: Ambush1Slot[] = [];
const ambush2: Ambush2Slot[] = [];

const battle: BattleState = {
  frameCounter: 0,
  pedsWithAi: 0,
  deadCubans: 0,
  deadHaitians: 0,
  allPedsCanDie: false,
  roofBlipCleared: false,
  playerSpotted: false,
  playerSpottedMelee: false,
  playerWarned: false,
  ambush1Created: false,
  ambush2Created: false,
  truck1Dead: false,
  truck1InPosition: false,
  roofBlip: null,
  roofSphere: null,
  truck1: null,
};

function resetBattleState(): void {
  cubans.length = 0;
  haitians.length = 0;
  ambush1.length = 0;
  ambush2.length = 0;
  battle.frameCounter = 0;
  battle.pedsWithAi = 0;
  battle.deadCubans = 0;
  battle.deadHaitians = 0;
  battle.allPedsCanDie = false;
  battle.roofBlipCleared = false;
  battle.playerSpotted = false;
  battle.playerSpottedMelee = false;
  battle.playerWarned = false;
  battle.ambush1Created = false;
  battle.ambush2Created = false;
  battle.truck1Dead = false;
  battle.truck1InPosition = false;
  battle.roofBlip = null;
  battle.roofSphere = null;
  battle.truck1 = null;
}

async function playHait3Cutscene(): Promise<void> {
  let lineIdx;
  let line;

  Streaming.LoadSpecialCharacter(1, 'CSplay');
  Streaming.LoadSpecialCharacter(2, 'apoulet');
  Streaming.LoadSpecialModel(CUTOBJ01, 'htable');
  Streaming.LoadSpecialModel(CUTOBJ02, 'hatrifl');
  Streaming.LoadScene(-962.697, 149.793, 10.21);
  Streaming.SetAreaVisible(Interior.PoliceStation);
  World.SetExtraColors(13, false);
  Streaming.LoadAllModelsNow();

  while (
    !Streaming.HasSpecialCharacterLoaded(1) ||
    !Streaming.HasSpecialCharacterLoaded(2) ||
    !Streaming.HasModelLoaded(CUTOBJ01) ||
    !Streaming.HasModelLoaded(CUTOBJ02)
  ) {
    await asyncWait(0);
  }

  Cutscene.Load('hat_3');
  Cutscene.SetOffset(-962.799, 148.391, 8.355);
  Camera.SetNearClip(0.1);

  $.cs_player = CutsceneObject.Create(SPECIAL01);
  $.cs_player.setAnim('CSplay');
  $.cs_apoulet = CutsceneObject.Create(SPECIAL02);
  $.cs_apoulet.setAnim('apoulet');
  $.cs_htable = CutsceneObject.Create(CUTOBJ01);
  $.cs_htable.setAnim('htable');
  $.cs_rifle = CutsceneObject.Create(CUTOBJ02);
  $.cs_rifle.setAnim('hatrifl');

  World.ClearArea(-962.53, 141.69, 8.25, 2.0, true);
  $.player1.setCoordinates(-962.53, 141.69, 8.25);
  $.player1.setHeading(183.42);

  Camera.DoFade(2000, Fade.In);
  World.SwitchRubbish(false);
  Streaming.Switch(true);
  Cutscene.Start();

  $.cs_time = Cutscene.GetTime();
  for (lineIdx = 0; lineIdx < HAIT3_CUTSCENE_LINES.length; lineIdx++) {
    line = HAIT3_CUTSCENE_LINES[lineIdx];
    while ($.cs_time < line.time) {
      await asyncWait(0);
      $.cs_time = Cutscene.GetTime();
    }
    Text.PrintNow(line.key, 10000, TextStyle.Middle);
  }

  while ($.cs_time < 39680) {
    await asyncWait(0);
    $.cs_time = Cutscene.GetTime();
  }
  Text.ClearPrints();

  while ($.cs_time < 42464) {
    await asyncWait(0);
    $.cs_time = Cutscene.GetTime();
  }

  Camera.DoFade(2000, Fade.Out);
  Text.ClearPrints();
  while (Camera.GetFadingStatus()) {
    await asyncWait(0);
  }

  Streaming.SetAreaVisible(Interior.MainMap);
  Streaming.LoadScene(-962.53, 141.69, 8.25);
  World.ClearExtraColors(false);
  World.SwitchRubbish(true);
  Cutscene.Clear();
  Camera.SetBehindPlayer();

  Streaming.UnloadSpecialCharacter(1);
  Streaming.UnloadSpecialCharacter(2);
  Streaming.MarkModelAsNoLongerNeeded(CUTOBJ01);
  Streaming.MarkModelAsNoLongerNeeded(CUTOBJ02);
}

function isPlayerOnRoof(): boolean {
  return $.player1.isInAngledArea3D(-936.42, 109.11, 13.0, -873.118, 45.222, 18.0, 30.0, false);
}

function checkSpottedBy(spotter: Char): void {
  if (battle.playerSpotted) {
    return;
  }
  if (spotter.hasSpottedPlayer($.player1) && $.player1.isShooting() && !isPlayerOnRoof()) {
    battle.playerSpotted = true;
  }
}

function checkMeleeDeathExposure(ped: Char): void {
  if (isPlayerOnRoof()) {
    battle.playerSpottedMelee = false;
    return;
  }
  if (!battle.playerSpottedMelee && Char.IsDead(ped) && ped.hasBeenDamagedByChar($.scplayer)) {
    ped.clearLastDamageEntity();
    if (
      ped.hasBeenDamagedByWeapon(WeaponType.AnyMelee) ||
      ped.hasBeenDamagedByWeapon(WeaponType.RammedByCar) ||
      ped.hasBeenDamagedByWeapon(WeaponType.RunOverByCar) ||
      ped.hasBeenDamagedByWeapon(WeaponType.AnyWeapon)
    ) {
      ped.clearLastWeaponDamage();
      battle.playerSpottedMelee = true;
    }
  }
}

function findClosestAliveHaitian(fromPed: Char): Char | null {
  let i, ped, fromCoords, targCoords, dist, closestDist;
  let closest: Char | null;

  closestDist = 50.0;
  closest = null;
  fromCoords = fromPed.getCoordinates();

  for (i = 0; i < haitians.length; i++) {
    ped = haitians[i].ped;
    if (!Char.IsDead(ped)) {
      targCoords = ped.getCoordinates();
      dist = Math.GetDistanceBetweenCoords2D(fromCoords.x, fromCoords.y, targCoords.x, targCoords.y);
      if (dist < closestDist) {
        closestDist = dist;
        closest = ped;
      }
    }
  }
  return closest;
}

function findClosestAliveCuban(fromPed: Char): Char | null {
  let i, ped, fromCoords, targCoords, dist, closestDist;
  let closest: Char | null;

  closestDist = 50.0;
  closest = null;
  fromCoords = fromPed.getCoordinates();

  for (i = 0; i < cubans.length; i++) {
    ped = cubans[i].ped;
    if (!Char.IsDead(ped)) {
      targCoords = ped.getCoordinates();
      dist = Math.GetDistanceBetweenCoords2D(fromCoords.x, fromCoords.y, targCoords.x, targCoords.y);
      if (dist < closestDist) {
        closestDist = dist;
        closest = ped;
      }
    }
  }
  if (battle.ambush1Created) {
    for (i = 0; i < ambush1.length; i++) {
      ped = ambush1[i].ped;
      if (!Char.IsDead(ped)) {
        targCoords = ped.getCoordinates();
        dist = Math.GetDistanceBetweenCoords2D(fromCoords.x, fromCoords.y, targCoords.x, targCoords.y);
        if (dist < closestDist) {
          closestDist = dist;
          closest = ped;
        }
      }
    }
  }
  if (battle.ambush2Created) {
    for (i = 0; i < ambush2.length; i++) {
      ped = ambush2[i].ped;
      if (!Char.IsDead(ped)) {
        targCoords = ped.getCoordinates();
        dist = Math.GetDistanceBetweenCoords2D(fromCoords.x, fromCoords.y, targCoords.x, targCoords.y);
        if (dist < closestDist) {
          closestDist = dist;
          closest = ped;
        }
      }
    }
  }
  return closest;
}

function initPendingFighters(): void {
  let i, hSlot, cSlot, enemy;

  for (i = 0; i < haitians.length; i++) {
    hSlot = haitians[i];
    if (!hSlot.gotAi && !Char.IsDead(hSlot.ped) && !hSlot.ped.isWaitingForWorldCollision()) {
      hSlot.ped.clearThreatSearch();
      enemy = cubans[i].ped;
      if (!Char.IsDead(enemy)) {
        hSlot.ped.setObjKillCharOnFoot(enemy);
        hSlot.target = enemy;
      }
      hSlot.ped.setPersonality(PedStat.ToughGuy);
      if (i > 0) {
        hSlot.ped.setOnlyDamagedByPlayer(true);
      }
      ++battle.pedsWithAi;
      hSlot.gotAi = true;
    }
  }

  for (i = 0; i < cubans.length; i++) {
    cSlot = cubans[i];
    if (!cSlot.gotAi && !Char.IsDead(cSlot.ped) && !cSlot.ped.isWaitingForWorldCollision()) {
      cSlot.ped.clearThreatSearch();
      enemy = haitians[i].ped;
      if (!Char.IsDead(enemy)) {
        cSlot.ped.setObjKillCharOnFoot(enemy);
        cSlot.target = enemy;
      }
      cSlot.ped.setPersonality(PedStat.ToughGuy);
      cSlot.ped.setOnlyDamagedByPlayer(true);
      cSlot.blip = Blip.AddForChar(cSlot.ped);
      ++battle.pedsWithAi;
      cSlot.gotAi = true;
    }
  }
}

function allowAllFightersToDie(): void {
  let i;

  for (i = 1; i < cubans.length; i++) {
    if (!Char.IsDead(cubans[i].ped)) {
      cubans[i].ped.setOnlyDamagedByPlayer(false);
    }
  }
  for (i = 0; i < haitians.length; i++) {
    if (!Char.IsDead(haitians[i].ped)) {
      haitians[i].ped.setOnlyDamagedByPlayer(false);
    }
  }
  battle.allPedsCanDie = true;
}

function spawnAmbush1(): void {
  let truck, driver, p0, p1, p2;

  truck = Car.Create(BURRITO, TRUCK1_START.x, TRUCK1_START.y, TRUCK1_START.z);
  truck.setHeading(275.73);
  driver = Char.CreateInsideCar(truck, PedType.CivMale, CBa);
  p0 = Char.CreateAsPassenger(truck, PedType.CivMale, CBb, 0);
  p1 = Char.CreateAsPassenger(truck, PedType.CivMale, CBa, 1);
  p2 = Char.CreateAsPassenger(truck, PedType.CivMale, CBb, 2);

  driver.clearThreatSearch();
  driver.setPersonality(PedStat.ToughGuy);
  p0.clearThreatSearch();
  p0.setPersonality(PedStat.ToughGuy);
  p1.clearThreatSearch();
  p1.setPersonality(PedStat.ToughGuy);
  p2.clearThreatSearch();
  p2.setPersonality(PedStat.ToughGuy);

  truck.setIdle();
  truck.gotoCoordinates(TRUCK1_DEST.x, TRUCK1_DEST.y, TRUCK1_DEST.z);
  truck.setDrivingStyle(DrivingMode.AvoidCars);
  truck.setCruiseSpeed(35.0);

  ambush1.push(
    { ped: driver, blip: Blip.AddForChar(driver), target: null, inPosition: false, dead: false, initialTargetIdx: 9 },
    { ped: p0, blip: Blip.AddForChar(p0), target: null, inPosition: false, dead: false, initialTargetIdx: 8 },
    { ped: p1, blip: Blip.AddForChar(p1), target: null, inPosition: false, dead: false, initialTargetIdx: 7 },
    { ped: p2, blip: Blip.AddForChar(p2), target: null, inPosition: false, dead: false, initialTargetIdx: 7 }
  );

  battle.truck1 = truck;
  Text.PrintNow('HAM3_7', 5000, TextStyle.Middle);
  battle.frameCounter = 19;
  battle.ambush1Created = true;
}

function spawnAmbush2(): void {
  let i, spec, ped;

  for (i = 0; i < AMBUSH2_SPAWNS.length; i++) {
    spec = AMBUSH2_SPAWNS[i];
    ped = Char.Create(PedType.CivMale, spec.model, spec.pos.x, spec.pos.y, spec.pos.z);
    ped.clearThreatSearch();
    ped.setThreatSearch(THREAT_GANG_HAITIAN);
    if (spec.hasKatana) {
      ped.giveWeapon(WeaponType.Katana, 1);
    }
    ped.setPersonality(PedStat.ToughGuy);
    ped.setObjRunToCoord(FIGHT1_POS.x, FIGHT1_POS.y);
    ambush2.push({
      ped,
      blip: Blip.AddForChar(ped),
      target: null,
      stage: 1,
      dead: false,
      initialTargetIdx: spec.initialTargetIdx,
    });
  }

  Text.PrintNow('HAM3_7', 5000, TextStyle.Middle);
  battle.frameCounter = 23;
  battle.ambush2Created = true;
}

function updateCubanSlot(idx: number): void {
  let slot, nextTarget;

  slot = cubans[idx];
  if (slot.dead) {
    return;
  }
  if (Char.IsDead(slot.ped)) {
    if (slot.blip) {
      slot.blip.remove();
      slot.blip = null;
    }
    ++battle.deadCubans;
    checkMeleeDeathExposure(slot.ped);
    slot.dead = true;
    return;
  }

  checkSpottedBy(slot.ped);
  if (!slot.target || Char.IsDead(slot.target)) {
    nextTarget = findClosestAliveHaitian(slot.ped);
    if (nextTarget) {
      slot.ped.setObjKillCharOnFoot(nextTarget);
      slot.target = nextTarget;
    }
  }
}

function updateHaitianSlot(idx: number): void {
  let slot, nextTarget;

  slot = haitians[idx];
  if (slot.dead) {
    return;
  }
  if (Char.IsDead(slot.ped)) {
    ++battle.deadHaitians;
    checkMeleeDeathExposure(slot.ped);
    slot.dead = true;
    return;
  }

  if (!slot.target || Char.IsDead(slot.target)) {
    nextTarget = findClosestAliveCuban(slot.ped);
    if (nextTarget) {
      slot.ped.setObjKillCharOnFoot(nextTarget);
      slot.target = nextTarget;
    }
  }
}

function updateAmbush1(frame: number): void {
  let idx, slot, car, nextTarget;

  if (!battle.truck1Dead && battle.truck1) {
    if (Car.IsDead(battle.truck1)) {
      battle.truck1Dead = true;
    } else if (!battle.truck1InPosition) {
      if (battle.truck1.locate3D(TRUCK1_DEST.x, TRUCK1_DEST.y, TRUCK1_DEST.z, 3.0, 3.0, 3.0, false)) {
        battle.truck1.setCruiseSpeed(0.0);
        battle.truck1.setIdle();
        battle.truck1InPosition = true;
      } else if (ambush1[0].dead) {
        battle.truck1.setCruiseSpeed(0.0);
        battle.truck1.setIdle();
      }
    }
  }

  if (frame < 21 || frame > 24) {
    return;
  }
  idx = frame - 21;
  slot = ambush1[idx];
  if (slot.dead) {
    return;
  }

  if (Char.IsDead(slot.ped)) {
    if (slot.blip) {
      slot.blip.remove();
      slot.blip = null;
    }
    ++battle.deadCubans;
    checkMeleeDeathExposure(slot.ped);
    slot.dead = true;
    return;
  }

  if (!slot.inPosition) {
    if (battle.truck1InPosition || (idx > 0 && ambush1[0].dead && !battle.truck1Dead)) {
      if (slot.ped.isInAnyCar()) {
        car = slot.ped.storeCarIsIn();
        battle.truck1 = car;
        if (!Car.IsDead(car)) {
          slot.ped.setObjLeaveCar(car);
        }
      } else {
        if (battle.truck1InPosition ? idx <= 1 : idx >= 2) {
          slot.target = haitians[slot.initialTargetIdx].ped;
          if (!Char.IsDead(slot.target)) {
            slot.ped.setObjKillCharOnFoot(slot.target);
          }
        }
        slot.inPosition = true;
      }
    }
  }

  if (slot.inPosition && (!slot.target || Char.IsDead(slot.target))) {
    nextTarget = findClosestAliveHaitian(slot.ped);
    if (nextTarget) {
      slot.ped.setObjKillCharOnFoot(nextTarget);
      slot.target = nextTarget;
    }
  }

  checkSpottedBy(slot.ped);
}

function updateAmbush2(frame: number): void {
  let idx, slot, nextTarget;

  if (frame < 25 || frame > 30) {
    return;
  }
  idx = frame - 25;
  slot = ambush2[idx];
  if (slot.dead) {
    return;
  }

  if (Char.IsDead(slot.ped)) {
    if (slot.blip) {
      slot.blip.remove();
      slot.blip = null;
    }
    ++battle.deadCubans;
    checkMeleeDeathExposure(slot.ped);
    slot.dead = true;
    return;
  }

  if (slot.stage === 1 && slot.ped.locateOnFoot2D(FIGHT1_POS.x, FIGHT1_POS.y, 4.0, 4.0, false)) {
    slot.stage = 2;
  }
  if (slot.stage === 2) {
    slot.target = haitians[slot.initialTargetIdx].ped;
    if (!Char.IsDead(slot.target)) {
      slot.ped.setObjKillCharOnFoot(slot.target);
    }
    slot.stage = 3;
  }
  if (slot.stage === 3 && (!slot.target || Char.IsDead(slot.target))) {
    nextTarget = findClosestAliveHaitian(slot.ped);
    if (nextTarget) {
      slot.ped.setObjKillCharOnFoot(nextTarget);
      slot.target = nextTarget;
    }
  }
  checkSpottedBy(slot.ped);
}

async function runBattleLoop(): Promise<void> {
  TIMERA = 0;
  TIMERB = 0;

  while (battle.deadCubans < 20) {
    await asyncWait(0);
    ++battle.frameCounter;
    if (battle.frameCounter > 30) {
      battle.frameCounter = 0;
    }

    if (battle.pedsWithAi < 20) {
      initPendingFighters();
    }
    $.player1.clearWantedLevel();

    if (battle.frameCounter >= 0 && battle.frameCounter <= 9) {
      updateCubanSlot(battle.frameCounter);
    } else if (battle.frameCounter >= 10 && battle.frameCounter <= 19) {
      updateHaitianSlot(battle.frameCounter - 10);
    }

    if (battle.deadHaitians >= 3 && !battle.playerWarned) {
      Text.PrintNow('HAM3_8', 5000, TextStyle.Middle);
      battle.playerWarned = true;
    }
    if (battle.deadHaitians >= 10) {
      Text.PrintNow('HAM3_2', 5000, TextStyle.Middle);
      FAIL('mission_failed');
    }
    if (battle.playerSpotted || battle.playerSpottedMelee) {
      Text.PrintNow('HAM3_4', 5000, TextStyle.Middle);
      FAIL('mission_failed');
    }

    if (isPlayerOnRoof()) {
      if (!battle.allPedsCanDie && TIMERA > 25000) {
        allowAllFightersToDie();
        Text.PrintNow('HAM3_3', 5000, TextStyle.Middle);
      }
      if ($.player1.locateOnFoot3D(ROOF_POS.x, ROOF_POS.y, ROOF_POS.z, 2.0, 2.0, 2.0, false)) {
        if (!battle.allPedsCanDie) {
          allowAllFightersToDie();
          Text.PrintNow('HAM3_3', 5000, TextStyle.Middle);
        }
        if (!battle.roofBlipCleared) {
          if (battle.roofBlip) {
            battle.roofBlip.remove();
            battle.roofBlip = null;
          }
          if (battle.roofSphere) {
            battle.roofSphere.remove();
            battle.roofSphere = null;
          }
          battle.roofBlipCleared = true;
        }
      }
    }

    if (!battle.ambush1Created && battle.deadCubans >= 5) {
      spawnAmbush1();
    }
    if (!battle.ambush2Created && battle.deadCubans >= 12) {
      spawnAmbush2();
    }
    if (battle.ambush1Created) {
      updateAmbush1(battle.frameCounter);
    }
    if (battle.ambush2Created) {
      updateAmbush2(battle.frameCounter);
    }
  }
}

async function runHait3Body(): Promise<void> {
  let i, spec, ped;

  resetBattleState();
  await playHait3Cutscene();

  $.player1.setMood(PlayerMood.Calm, 60000);
  await loadModels(...HAIT3_MODELS);

  Camera.SetFadingColor(0, 0, 0);
  await asyncWait(500);
  Camera.DoFade(1500, Fade.In);

  $.player1.shutUp(true);
  Game.SetWantedMultiplier(0.5);
  Text.PrintNow('HAM3_1', 5000, TextStyle.Middle);
  Text.Print('HAM3_5', 5000, TextStyle.Middle);

  for (i = 0; i < CUBAN_SPAWNS.length; i++) {
    spec = CUBAN_SPAWNS[i];
    ped = Char.Create(PedType.CivMale, spec.model, spec.pos.x, spec.pos.y, spec.pos.z);
    cubans.push({ ped, blip: null, target: null, gotAi: false, dead: false });
  }
  for (i = 0; i < HAITIAN_SPAWNS.length; i++) {
    spec = HAITIAN_SPAWNS[i];
    ped = Char.Create(PedType.CivMale, spec.model, spec.pos.x, spec.pos.y, spec.pos.z);
    haitians.push({ ped, blip: null, target: null, gotAi: false, dead: false });
  }

  battle.roofBlip = Blip.AddForCoord(ROOF_POS.x, ROOF_POS.y, ROOF_POS.z);
  battle.roofSphere = Sphere.Create(ROOF_POS.x, ROOF_POS.y, ROOF_POS.z, 2.0);
  $.player1.giveWeapon(WeaponType.Sniper, 30);

  await runBattleLoop();

  if (battle.roofBlip) {
    battle.roofBlip.remove();
    battle.roofBlip = null;
  }
  $.flag_haitian_mission3_passed = 1;
  if ($.haitian_contact_blip) {
    $.haitian_contact_blip.remove();
  }
}

function cleanupHait3(): void {
  let i;

  for (i = 0; i < cubans.length; i++) {
    if (cubans[i].blip) {
      cubans[i].blip!.remove();
    }
  }
  for (i = 0; i < ambush1.length; i++) {
    if (ambush1[i].blip) {
      ambush1[i].blip!.remove();
    }
  }
  for (i = 0; i < ambush2.length; i++) {
    if (ambush2[i].blip) {
      ambush2[i].blip!.remove();
    }
  }
  if (battle.roofSphere) {
    battle.roofSphere.remove();
  }
  if (battle.roofBlip) {
    battle.roofBlip.remove();
  }

  $.player1.shutUp(false);
  Game.SetWantedMultiplier(1.0);
  releaseModels(...HAIT3_MODELS);
  $.timer_mobile_start = Clock.GetGameTimer();
}

export default async function () {
  await runMission(
    {
      name: 'side/hait3.ts',
      textTable: 'HAIT3',
      passedKey: 'HAT_3',
      reward: 5000,
      progress: 1,
      dropoff: { x: -957.904, y: 122.843, z: 8.278, heading: 356.948 },
    },
    runHait3Body,
    cleanupHait3
  );
}
