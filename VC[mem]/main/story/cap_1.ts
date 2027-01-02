import {
  BlipColor,
  CameraMode,
  CarLock,
  CarMission,
  Fade,
  Interior,
  MissionAudioSlot,
  PedStat,
  PedType,
  PlayerMood,
  RadarSprite,
  SwitchType,
  TempAction,
  TextStyle,
  WeaponType,
} from '../../../.config/vc.enums.mts';
import {
  type CutsceneLine,
  type Transform,
  type Vec3,
  loadModels,
  releaseModels,
  runMission,
} from '../../core/index.mts';
import { $, FAIL } from '../../utils';

type AssetId = 'boatyard' | 'showroom' | 'malibu' | 'icecream' | 'taxifirm' | 'porn';

interface AssetTarget {
  id: AssetId;
  blipPos: Vec3;
  sprite: RadarSprite;
  gotoPos: Vec3;
  arriveKey: string;
  taxedKey: string;
  leaveKey: string;
  waypointsIn: readonly [number, number][];
  stuckZ: number;
  waypointsOut: readonly [number, number][];
  batch: 1 | 2;
}

interface CollectorWave {
  driver: Char;
  passenger: Char;
  car: Car;
  blip: Blip;
  targetIdx: number;
  stage: number;
  waypointIdx: number;
  inCarFlag: number;
  stuckPos: { x: number; y: number };
  stuckTimer: number;
  gotoTimer: number;
  inCarTimer: number;
  cash: number;
  spawned: boolean;
  deadHandled: boolean;
}

interface AudioQueueState {
  flags: number[];
  timeouts: number[];
  inUse: boolean;
  playerTauntIdx: number;
  playerTauntTimer: number;
  collectorTauntIdx: number;
  collectorTauntTimer: number;
}

const CAP1_CUTSCENE_LINES: readonly CutsceneLine[] = [
  { time: 2420, key: 'CAP_01' },
  { time: 5636, key: 'CAP_02' },
  { time: 6065, key: 'CAP_03' },
  { time: 10876, key: 'CAP_04' },
  { time: 14640, key: 'CAP_05' },
  { time: 17053, key: 'CAP_06' },
  { time: 20816, key: 'CAP_07' },
  { time: 22129, key: 'CAP_08' },
  { time: 24218, key: 'CAP_09' },
  { time: 27085, key: 'CAP_10' },
];

const ASSET_TARGETS: readonly AssetTarget[] = [
  {
    id: 'boatyard',
    blipPos: { x: -640.8567, y: -1491.8431, z: 12.758 },
    sprite: RadarSprite.Boatyard,
    gotoPos: { x: -726.0752, y: -1494.4872, z: 10.3799 },
    arriveKey: 'CAP1_C2',
    taxedKey: 'CAP1_B2',
    leaveKey: 'CAP1_D2',
    waypointsIn: [
      [-725.3655, -1501.6598],
      [-681.0613, -1490.4276],
      [-636.2616, -1500.1516],
      [-642.8112, -1496.4293],
    ],
    stuckZ: 10.8,
    waypointsOut: [
      [-642.8112, -1496.4293],
      [-636.2616, -1500.1516],
      [-681.0613, -1490.4276],
      [-725.3655, -1501.6598],
    ],
    batch: 1,
  },
  {
    id: 'showroom',
    blipPos: { x: -1014.4678, y: -833.3465, z: 12.0452 },
    sprite: RadarSprite.Sunyard,
    gotoPos: { x: -1025.1687, y: -904.9712, z: 13.2096 },
    arriveKey: 'CAP1_C4',
    taxedKey: 'CAP1_B4',
    leaveKey: 'CAP1_D4',
    waypointsIn: [[-1023.7896, -901.9847]],
    stuckZ: 13.8,
    waypointsOut: [[-1023.7896, -901.9847]],
    batch: 1,
  },
  {
    id: 'malibu',
    blipPos: { x: 499.791, y: -63.8411, z: 10.4539 },
    sprite: RadarSprite.Malibuclub,
    gotoPos: { x: 506.2871, y: -82.8296, z: 9.2532 },
    arriveKey: 'CAP1_C9',
    taxedKey: 'CAP1_B9',
    leaveKey: 'CAP1_D9',
    waypointsIn: [
      [501.5787, -81.769],
      [491.7617, -78.5777],
    ],
    stuckZ: 9.5,
    waypointsOut: [
      [491.7617, -78.5777],
      [501.5787, -81.769],
    ],
    batch: 2,
  },
  {
    id: 'icecream',
    blipPos: { x: -863.9365, y: -576.4991, z: 10.0646 },
    sprite: RadarSprite.Ice,
    gotoPos: { x: -852.5533, y: -568.4194, z: 10.0567 },
    arriveKey: 'CAP1_C3',
    taxedKey: 'CAP1_B3',
    leaveKey: 'CAP1_D3',
    waypointsIn: [],
    stuckZ: 10.5,
    waypointsOut: [],
    batch: 1,
  },
  {
    id: 'taxifirm',
    blipPos: { x: -997.1398, y: 189.8333, z: 10.3916 },
    sprite: RadarSprite.Kcabs,
    gotoPos: { x: -1016.2645, y: 199.9105, z: 10.2062 },
    arriveKey: 'CAP1_C5',
    taxedKey: 'CAP1_B5',
    leaveKey: 'CAP1_D5',
    waypointsIn: [[-1009.2858, 196.7185]],
    stuckZ: 10.5,
    waypointsOut: [[-1009.2858, 196.7185]],
    batch: 1,
  },
  {
    id: 'porn',
    blipPos: { x: 8.5461, y: 968.7767, z: 9.8996 },
    sprite: RadarSprite.Film,
    gotoPos: { x: 17.6185, y: 962.106, z: 9.727 },
    arriveKey: 'CAP1_C0',
    taxedKey: 'CAP1_B0',
    leaveKey: 'CAP1_D0',
    waypointsIn: [[12.285, 963.0108]],
    stuckZ: 10.5,
    waypointsOut: [[12.285, 963.0108]],
    batch: 2,
  },
];

const COLLECTOR_SPAWNS: readonly Transform[] = [
  { x: -866.8224, y: -448.586, z: 9.8801, heading: 198.0 },
  { x: -830.2028, y: 756.1009, z: 9.8816, heading: 264.7463 },
  { x: -301.5698, y: 1245.774, z: 9.8718, heading: 181.6262 },
];

const AUDIO_NAMES: readonly string[] = [
  'CAP1_2',
  'CAP1_3',
  'CAP1_4',
  'CAP1_5',
  'CAP1_6',
  'CAP1_7',
  'CAP1_8',
  'CAP1_9',
  'CAP1_10',
  'CAP1_11',
  'CAP1_12',
];

const PLAYER_TAUNT_ORDER: readonly number[] = [3, 4];
const COLLECTOR_TAUNT_ORDER: readonly number[] = [2, 10, 0, 1, 6, 7, 5, 8, 9];
const MISSION_MODELS: readonly number[] = [M4, CHROMEGUN, SANCHEZ];

function getAssetAcquired(id: AssetId): number {
  switch (id) {
    case 'boatyard': return $.boatyard_asset_acquired;
    case 'showroom': return $.showroom_asset_acquired;
    case 'malibu': return $.malibu_asset_acquired;
    case 'icecream': return $.icecream_asset_acquired;
    case 'taxifirm': return $.taxifirm_asset_acquired;
    case 'porn': return $.porn_asset_acquired;
  }
}

function getAssetDone(id: AssetId): number {
  switch (id) {
    case 'boatyard': return $.boatyard_done;
    case 'showroom': return $.showroom_done;
    case 'malibu': return $.malibu_done;
    case 'icecream': return $.icecream_done;
    case 'taxifirm': return $.taxifirm_done;
    case 'porn': return $.porn_done;
  }
}

function setAssetDone(id: AssetId, value: number): void {
  switch (id) {
    case 'boatyard': $.boatyard_done = value; break;
    case 'showroom': $.showroom_done = value; break;
    case 'malibu': $.malibu_done = value; break;
    case 'icecream': $.icecream_done = value; break;
    case 'taxifirm': $.taxifirm_done = value; break;
    case 'porn': $.porn_done = value; break;
  }
}

function getAssetCashRemoved(id: AssetId): number {
  switch (id) {
    case 'boatyard': return $.boatyard_cash_pickup_removed;
    case 'showroom': return $.showroom_cash_pickup_removed;
    case 'malibu': return $.malibu_cash_pickup_removed;
    case 'icecream': return $.icecream_cash_pickup_removed;
    case 'taxifirm': return $.taxifirm_cash_pickup_removed;
    case 'porn': return $.porn_cash_pickup_removed;
  }
}

function getAssetCashPos(id: AssetId): [number, number, number] {
  switch (id) {
    case 'boatyard': return [$.boatcashx, $.boatcashy, $.boatcashz];
    case 'showroom': return [$.carbuyx, $.carbuyy, $.carbuyz];
    case 'malibu': return [$.bankbuyx, $.bankbuyy, $.bankbuyz];
    case 'icecream': return [$.icebuyx, $.icebuyy, $.icebuyz];
    case 'taxifirm': return [$.taxicashx, $.taxicashy, $.taxicashz];
    case 'porn': return [$.porncashx, $.porncashy, $.porncashz];
  }
}

function getAssetRevenue(id: AssetId): number {
  switch (id) {
    case 'boatyard': return $.boatyard_revenue;
    case 'showroom': return $.showroom_revenue;
    case 'malibu': return $.malibu_revenue;
    case 'icecream': return $.icecream_revenue;
    case 'taxifirm': return $.taxifirm_revenue;
    case 'porn': return $.porn_revenue;
  }
}

function removeAssetBlip(id: AssetId): void {
  switch (id) {
    case 'boatyard': $.boatyard_blip.remove(); break;
    case 'showroom': $.showroom_blip.remove(); break;
    case 'malibu': $.malibu_blip.remove(); break;
    case 'icecream': $.icecream_blip.remove(); break;
    case 'taxifirm': $.taxifirm_blip.remove(); break;
    case 'porn': $.porn_blip.remove(); break;
  }
}

function removeAssetCashPickup(id: AssetId): void {
  switch (id) {
    case 'boatyard':
      $.boatyard_cash_pickup.remove();
      $.boatyard_cash_pickup_removed = 1;
      break;
    case 'showroom':
      $.showroom_cash_pickup.remove();
      $.showroom_cash_pickup_removed = 1;
      break;
    case 'malibu':
      $.malibu_cash_pickup.remove();
      $.malibu_cash_pickup_removed = 1;
      break;
    case 'icecream':
      $.icecream_cash_pickup.remove();
      $.icecream_cash_pickup_removed = 1;
      break;
    case 'taxifirm':
      $.taxifirm_cash_pickup.remove();
      $.taxifirm_cash_pickup_removed = 1;
      break;
    case 'porn':
      $.porn_cash_pickup.remove();
      $.porn_cash_pickup_removed = 1;
      break;
  }
}

function setupAssetTargets(): void {
  let i: number;
  let target: AssetTarget;
  let blip: Blip;

  for (i = 0; i < ASSET_TARGETS.length; i++) {
    target = ASSET_TARGETS[i];
    if (getAssetAcquired(target.id) === 1) {
      blip = Blip.AddShortRangeSpriteForCoord(target.blipPos.x, target.blipPos.y, target.blipPos.z, target.sprite);
      if (target.id === 'malibu') {
        blip.changeScale(2);
        blip.changeColor(BlipColor.Magenta);
        $.malibu_blip = blip;
      } else if (target.id === 'porn') {
        $.porn_blip = blip;
        $.porn_north_gate_closed.delete();
      } else if (target.id === 'icecream') {
        $.icecream_blip = blip;
      } else if (target.id === 'taxifirm') {
        $.taxifirm_blip = blip;
      } else if (target.id === 'boatyard') {
        $.boatyard_blip = blip;
      } else {
        $.showroom_blip = blip;
      }
    } else {
      setAssetDone(target.id, 2);
    }
  }
}

function restoreAssetCashPickups(): void {
  if ($.icecream_cash_pickup_removed === 1) {
    $.icecream_cash_pickup.remove();
    $.icecream_cash_pickup = Pickup.CreateProtection($.icebuyx, $.icebuyy, $.icebuyz, $.icecream_revenue, $.icecream_revenue);
  }
  if ($.taxifirm_cash_pickup_removed === 1) {
    $.taxifirm_cash_pickup.remove();
    $.taxifirm_cash_pickup = Pickup.CreateProtection($.taxicashx, $.taxicashy, $.taxicashz, $.taxifirm_revenue, $.taxifirm_revenue);
  }
  if ($.boatyard_cash_pickup_removed === 1) {
    $.boatyard_cash_pickup.remove();
    $.boatyard_cash_pickup = Pickup.CreateProtection($.boatcashx, $.boatcashy, $.boatcashz, $.boatyard_revenue, $.boatyard_revenue);
  }
  if ($.malibu_cash_pickup_removed === 1) {
    $.malibu_cash_pickup.remove();
    $.malibu_cash_pickup = Pickup.CreateProtection($.bankbuyx, $.bankbuyy, $.bankbuyz, $.malibu_revenue, $.malibu_revenue);
  }
  if ($.showroom_cash_pickup_removed === 1) {
    $.showroom_cash_pickup.remove();
    $.showroom_cash_pickup = Pickup.CreateProtection($.carbuyx, $.carbuyy, $.carbuyz, $.showroom_revenue, $.showroom_revenue);
  }
  if ($.porn_cash_pickup_removed === 1) {
    $.porn_cash_pickup.remove();
    $.porn_cash_pickup = Pickup.CreateProtection($.porncashx, $.porncashy, $.porncashz, $.porn_revenue, $.porn_revenue);
  }
}

function pickNextTargetIndex(): number {
  let i: number;

  for (i = 0; i < ASSET_TARGETS.length; i++) {
    if (getAssetDone(ASSET_TARGETS[i].id) === 0) {
      setAssetDone(ASSET_TARGETS[i].id, 1);
      return i;
    }
  }
  return -1;
}

function areAllBatchesDone(waveStage: number): { firstDone: boolean; secondDone: boolean } {
  let firstDone: boolean, secondDone: boolean;

  firstDone =
    $.showroom_done === 2 &&
    $.boatyard_done === 2 &&
    $.icecream_done === 2 &&
    $.taxifirm_done === 2;
  secondDone = $.malibu_done === 2 && $.porn_done === 2 && waveStage === 0;
  return { firstDone, secondDone };
}

function configureCollectorPed(ped: Char, weapon: WeaponType, setCeaseTimer: boolean): void {
  ped.giveWeapon(weapon, 9999);
  ped.clearThreatSearch();
  ped.setThreatSearch(1);
  ped.setPersonality(PedStat.ToughGuy);
  ped.setHealth(250);
  if (setCeaseTimer) {
    ped.setCeaseAttackTimer(1150);
  }
  ped.setHeedThreats(true);
  ped.setStayInSamePlace(true);
  ped.setRunning(true);
}

function createEmptyWave(): CollectorWave {
  return {
    driver: -1 as unknown as Char,
    passenger: -1 as unknown as Char,
    car: -1 as unknown as Car,
    blip: -1 as unknown as Blip,
    targetIdx: -1,
    stage: 0,
    waypointIdx: 0,
    inCarFlag: 0,
    stuckPos: { x: 0.0, y: 0.0 },
    stuckTimer: 0,
    gotoTimer: 0,
    inCarTimer: 0,
    cash: 0,
    spawned: false,
    deadHandled: false,
  };
}

function driveWaveToTarget(wave: CollectorWave): void {
  let target: AssetTarget;

  if (Car.IsDead(wave.car) || wave.targetIdx < 0) {
    return;
  }
  target = ASSET_TARGETS[wave.targetIdx];
  wave.car.gotoCoordinatesAccurate(target.gotoPos.x, target.gotoPos.y, target.gotoPos.z);
  wave.car.setCruiseSpeed(100.0);
  wave.car.setDrivingStyle(2);
}

function spawnCollectorWave(wave: CollectorWave, spawn: Transform, addBlip: boolean): void {
  wave.car = Car.Create(SANCHEZ, spawn.x, spawn.y, spawn.z);
  wave.car.setHeading(spawn.heading);
  wave.car.setOnlyDamagedByPlayer(true);
  wave.car.setChangeLane(false);
  wave.car.setForwardSpeed(10.0);

  wave.driver = Char.CreateInsideCar(wave.car, PedType.CivMale, SPECIAL01);
  configureCollectorPed(wave.driver, WeaponType.M4, true);

  if (addBlip) {
    wave.blip = Blip.AddForChar(wave.driver);
    wave.blip.changeColor(BlipColor.Red);
  }

  wave.passenger = Char.CreateAsPassenger(wave.car, PedType.CivMale, SPECIAL02, 0);
  configureCollectorPed(wave.passenger, WeaponType.Shotgun, false);
  wave.passenger.followChar(wave.driver);

  wave.targetIdx = pickNextTargetIndex();
  driveWaveToTarget(wave);
  wave.spawned = true;
}

function stealOrSpawnCollectorBike(ped: Char, wave1Car: Car): void {
  let coords: Vec3, node: { nodeX: number; nodeY: number; nodeZ: number; angle: number };
  let foundCar: Car, maxPassengers: number;

  if (Char.IsDead(ped)) {
    return;
  }
  coords = ped.getCoordinates();
  if ($.player1.locateAnyMeansChar2D(ped, 30.0, 30.0, false)) {
    $.car.markAsNoLongerNeeded();
    $.car = -1 as unknown as Car;
    foundCar = World.GetRandomCarOfTypeInArea(
      coords.x - 40.0,
      coords.y - 40.0,
      coords.x + 40.0,
      coords.y + 40.0,
      -1
    ) as unknown as Car;
    $.car = foundCar;
    if (+foundCar === -1 || wave1Car === foundCar) {
      ped.setObjKillPlayerAnyMeans($.player1);
    } else if (foundCar.isHealthGreater(400)) {
      $.num_of_followers = ped.getNumberOfFollowers();
      maxPassengers = foundCar.getMaximumNumberOfPassengers();
      $.max_passengers = maxPassengers;
      foundCar.lockDoors(CarLock.Unlocked);
      foundCar.setCruiseSpeed(0.0);
      ped.setObjEnterCarAsDriver(foundCar);
    } else {
      ped.setObjKillPlayerAnyMeans($.player1);
      foundCar.markAsNoLongerNeeded();
      $.car = -1 as unknown as Car;
    }
  } else {
    node = Path.GetClosestCarNodeWithHeading(coords.x, coords.y, coords.z);
    if (!Camera.IsPointOnScreen(node.nodeX, node.nodeY, node.nodeZ, 3.0)) {
      if (!World.IsPointObscuredByAMissionEntity(node.nodeX, node.nodeY, node.nodeZ, 3.0, 3.0, 2.0)) {
        if (Streaming.HasModelLoaded(SANCHEZ)) {
          $.car.markAsNoLongerNeeded();
          $.car = Car.Create(SANCHEZ, node.nodeX, node.nodeY, node.nodeZ);
          $.car.setHeading(node.angle);
          ped.setObjEnterCarAsDriver($.car);
        }
      } else if (ped.locateOnFoot3D(node.nodeX, node.nodeY, node.nodeZ, 3.0, 3.0, 2.0, false)) {
        const charNode = Path.GetClosestCharNode(node.nodeX, node.nodeY, node.nodeZ);
        ped.setObjRunToCoord(charNode.nodeX, charNode.nodeY);
      }
    }
  }
}

function triggerArrivalAtTarget(wave: CollectorWave, target: AssetTarget, gameTimer: number, leaveCar: boolean): void {
  if (getAssetDone(target.id) !== 1) {
    return;
  }
  Text.PrintNow(target.arriveKey, 5000, TextStyle.Middle);
  $.print_timer = gameTimer + 5000;
  wave.stage = 1;
  wave.waypointIdx = 0;
  if (leaveCar) {
    wave.driver.setObjLeaveAnyCar();
  }
  setAssetDone(target.id, 2);
}

function updateOnFootTaxing(wave: CollectorWave, target: AssetTarget, gameTimer: number): void {
  let wpX: number, wpY: number;
  let cashCoords: [number, number, number];
  let revenue: number;

  if (!Car.IsDead(wave.car)) {
    wave.car.setTempAction(TempAction.Wait, 17);
  }

  cashCoords = getAssetCashPos(target.id);
  if (wave.stage === 1) {
    if (wave.waypointIdx < target.waypointsIn.length) {
      wpX = target.waypointsIn[wave.waypointIdx][0];
      wpY = target.waypointsIn[wave.waypointIdx][1];
    } else {
      wpX = cashCoords[0];
      wpY = cashCoords[1];
    }
    if (wave.waypointIdx === 0 && wave.driver.isStuck()) {
      if (!$.player1.locateAnyMeansChar2D(wave.driver, 120.0, 120.0, false)) {
        wave.driver.setCoordinates(wpX, wpY, target.stuckZ);
      }
    }
    if (wave.driver.isObjNoObj()) {
      wave.driver.setObjRunToCoord(wpX, wpY);
      wave.driver.setUsePednodeSeek(false);
    }
    if (wave.driver.locateOnFoot2D(wpX, wpY, 1.0, 1.0, false)) {
      if (wave.waypointIdx < target.waypointsIn.length) {
        wave.waypointIdx += 1;
        if (wave.waypointIdx < target.waypointsIn.length) {
          wave.driver.setObjRunToCoord(target.waypointsIn[wave.waypointIdx][0], target.waypointsIn[wave.waypointIdx][1]);
        } else {
          wave.driver.setObjRunToCoord(cashCoords[0], cashCoords[1]);
        }
        wave.driver.setUsePednodeSeek(false);
      } else {
        Text.PrintNow(target.taxedKey, 5000, TextStyle.Middle);
        $.print_timer = gameTimer + 5000;
        removeAssetBlip(target.id);
        removeAssetCashPickup(target.id);
        revenue = getAssetRevenue(target.id);
        wave.cash += revenue;
        wave.driver.setMoney(wave.cash);
        if (target.waypointsOut.length === 0) {
          wave.inCarFlag = 0;
          wave.stage = 100;
        } else {
          wave.stage = 2;
          wave.waypointIdx = 0;
          wave.driver.setObjRunToCoord(target.waypointsOut[0][0], target.waypointsOut[0][1]);
          wave.driver.setUsePednodeSeek(false);
        }
      }
    }
    return;
  }

  if (wave.stage === 2) {
    wpX = target.waypointsOut[wave.waypointIdx][0];
    wpY = target.waypointsOut[wave.waypointIdx][1];
    if (wave.driver.isObjNoObj()) {
      wave.driver.setObjRunToCoord(wpX, wpY);
      wave.driver.setUsePednodeSeek(false);
    }
    if (wave.driver.locateOnFoot2D(wpX, wpY, 1.0, 1.0, false)) {
      wave.waypointIdx += 1;
      if (wave.waypointIdx < target.waypointsOut.length) {
        wave.driver.setObjRunToCoord(target.waypointsOut[wave.waypointIdx][0], target.waypointsOut[wave.waypointIdx][1]);
        wave.driver.setUsePednodeSeek(false);
      } else {
        wave.inCarFlag = 0;
        wave.stage = 100;
      }
    }
  }
}

function queueAudioSlot(audio: AudioQueueState, slotIdx: number, gameTimer: number): void {
  if (audio.flags[slotIdx] === 0) {
    audio.flags[slotIdx] = 1;
    audio.timeouts[slotIdx] = gameTimer + 6000;
  }
}

function updateAudioQueue(audio: AudioQueueState, gameTimer: number): boolean {
  let i: number;

  for (i = 0; i < AUDIO_NAMES.length; i++) {
    if (audio.flags[i] === 3) {
      if (Audio.HasMissionAudioFinished(MissionAudioSlot.Slot1)) {
        Text.ClearThisPrint(AUDIO_NAMES[i]);
        audio.flags[i] = 0;
        audio.inUse = false;
        return true;
      }
    } else if (audio.flags[i] === 2) {
      if (Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot1)) {
        Audio.PlayMissionAudio(MissionAudioSlot.Slot1);
        audio.flags[i] = 3;
      }
    } else if (audio.flags[i] === 1) {
      if (!audio.inUse) {
        Audio.LoadMissionAudio(MissionAudioSlot.Slot1, AUDIO_NAMES[i] as unknown as number);
        audio.flags[i] = 2;
        audio.inUse = true;
      } else if (gameTimer > audio.timeouts[i]) {
        audio.flags[i] = 0;
      }
    }
  }
  return false;
}

function updateCollectorTaunts(driver: Char, audio: AudioQueueState, gameTimer: number): void {
  let slotIdx: number;

  if (!$.player1.locateOnFootChar2D(driver, 40.0, 40.0, false)) {
    return;
  }
  if ($.player1.isShooting() && audio.playerTauntTimer < gameTimer) {
    if (audio.playerTauntIdx < PLAYER_TAUNT_ORDER.length) {
      slotIdx = PLAYER_TAUNT_ORDER[audio.playerTauntIdx];
      queueAudioSlot(audio, slotIdx, gameTimer);
      audio.playerTauntIdx += 1;
      audio.playerTauntTimer = gameTimer + 3000;
    }
  }
  if (driver.isShooting() && audio.collectorTauntTimer < gameTimer) {
    if (audio.collectorTauntIdx < COLLECTOR_TAUNT_ORDER.length) {
      slotIdx = COLLECTOR_TAUNT_ORDER[audio.collectorTauntIdx];
      queueAudioSlot(audio, slotIdx, gameTimer);
      audio.collectorTauntIdx += 1;
      audio.collectorTauntTimer = gameTimer + 3000;
    }
  }
}

function updateCollectorWave(
  wave: CollectorWave,
  wave1Car: Car,
  gameTimer: number,
  audio: AudioQueueState
): void {
  let target: AssetTarget;
  let batches: { firstDone: boolean; secondDone: boolean };
  let carCoords: Vec3, node: { nodeX: number; nodeY: number; nodeZ: number };

  target = ASSET_TARGETS[wave.targetIdx >= 0 ? wave.targetIdx : 0];
  batches = areAllBatchesDone(wave.stage);

  if (wave.driver.isSittingInAnyCar()) {
    wave.car = wave.driver.storeCarIsInNoSave();
    wave.car.setOnlyDamagedByPlayer(true);
    wave.car.setChangeLane(false);

    if (!Char.IsDead(wave.passenger)) {
      if (!wave.driver.locateAnyMeansChar2D(wave.passenger, 20.0, 20.0, false)) {
        if (wave.passenger.isInCharsGroup(wave.driver)) {
          wave.passenger.leaveGroup();
          wave.passenger.setObjKillPlayerAnyMeans($.player1);
          wave.passenger.setCeaseAttackTimer(0);
        }
      }
    } else {
      wave.passenger.markAsNoLongerNeeded();
    }

    if (wave.stage === 100) {
      if (batches.firstDone && batches.secondDone) {
        wave.car.wanderRandomly();
      } else {
        wave.car.gotoCoordinatesAccurate(target.gotoPos.x, target.gotoPos.y, target.gotoPos.z);
        Text.PrintNow(target.leaveKey, 5000, TextStyle.Middle);
        $.print_timer = gameTimer + 5000;
        wave.targetIdx = pickNextTargetIndex();
        wave.car.setMission(CarMission.GotoCoords);
        if (wave.targetIdx >= 0) {
          target = ASSET_TARGETS[wave.targetIdx];
          wave.car.gotoCoordinatesAccurate(target.gotoPos.x, target.gotoPos.y, target.gotoPos.z);
        }
      }
      wave.car.setCruiseSpeed(100.0);
      wave.car.setDrivingStyle(2);
      wave.stage = 0;
    }

    if (wave.inCarFlag === 1) {
      if (batches.firstDone && batches.secondDone) {
        wave.car.wanderRandomly();
      } else if (wave.targetIdx >= 0) {
        wave.car.gotoCoordinatesAccurate(target.gotoPos.x, target.gotoPos.y, target.gotoPos.z);
      }
      wave.car.setCruiseSpeed(100.0);
      wave.car.setDrivingStyle(2);
    }
    wave.inCarFlag = 0;

    if (wave.targetIdx >= 0 && wave.driver.locateAnyMeans3D(target.gotoPos.x, target.gotoPos.y, target.gotoPos.z, 35.0, 35.0, 35.0, false)) {
      wave.car.setCruiseSpeed(8.0);
      if (wave.stage === 0) {
        if (wave.driver.locateAnyMeans3D(target.gotoPos.x, target.gotoPos.y, target.gotoPos.z, 6.0, 6.0, 6.0, false)) {
          wave.car.setTempAction(TempAction.Wait, 400);
        }
        if (wave.driver.locateStoppedAnyMeans3D(target.gotoPos.x, target.gotoPos.y, target.gotoPos.z, 6.0, 6.0, 6.0, false)) {
          wave.car.setTempAction(TempAction.Wait, 200);
          triggerArrivalAtTarget(wave, target, gameTimer, true);
        }
      }
    } else if (wave.stage === 0) {
      if (wave.driver.locateAnyMeans2D(wave.stuckPos.x, wave.stuckPos.y, 4.0, 4.0, false)) {
        if (wave.stuckTimer < gameTimer && !wave.car.isOnScreen()) {
          carCoords = wave.car.getCoordinates();
          node = Path.GetClosestCarNode(carCoords.x, carCoords.y, carCoords.z);
          if (!World.IsPointObscuredByAMissionEntity(node.nodeX, node.nodeY, node.nodeZ, 4.0, 4.0, 3.0)) {
            if (!Camera.IsPointOnScreen(node.nodeX, node.nodeY, node.nodeZ, 4.0)) {
              wave.car.setCoordinates(node.nodeX, node.nodeY, node.nodeZ);
              wave.car.turnToFaceCoord(target.gotoPos.x, target.gotoPos.y);
              wave.car.setCruiseSpeed(100.0);
              wave.car.setDrivingStyle(2);
              wave.stuckTimer = gameTimer + 4000;
              if (batches.firstDone && batches.secondDone) {
                wave.car.wanderRandomly();
              } else {
                wave.car.gotoCoordinatesAccurate(target.gotoPos.x, target.gotoPos.y, target.gotoPos.z);
              }
            }
          }
        }
      } else {
        carCoords = wave.car.getCoordinates();
        wave.stuckPos.x = carCoords.x;
        wave.stuckPos.y = carCoords.y;
        wave.stuckTimer = gameTimer + 4000;
      }

      if (gameTimer > wave.gotoTimer) {
        wave.car.setCruiseSpeed(100.0);
        wave.car.setDrivingStyle(2);
        if (batches.firstDone && batches.secondDone) {
          wave.car.wanderRandomly();
        } else {
          wave.car.gotoCoordinatesAccurate(target.gotoPos.x, target.gotoPos.y, target.gotoPos.z);
        }
        wave.gotoTimer = gameTimer + 2000;
      }
    }
  } else {
    if ($.no_obj_timer < gameTimer) {
      wave.driver.setObjNoObj();
      $.no_obj_timer = gameTimer + 1500;
    }

    if (wave.stage === 0 || wave.stage === 100) {
      if (wave.inCarFlag === 0) {
        if (wave.targetIdx >= 0 && wave.driver.locateAnyMeans3D(target.gotoPos.x, target.gotoPos.y, target.gotoPos.z, 6.0, 6.0, 6.0, false) && wave.stage === 0) {
          triggerArrivalAtTarget(wave, target, gameTimer, false);
        } else if (!$.player1.locateAnyMeansChar2D(wave.driver, 30.0, 30.0, false)) {
          if (!Car.IsDead(wave.car) && !wave.car.isInWater() && wave.driver.locateOnFootCar2D(wave.car, 30.0, 30.0, false)) {
            wave.driver.setObjEnterCarAsDriver(wave.car);
            wave.inCarTimer = gameTimer + 8000;
            wave.inCarFlag = 1;
          } else {
            stealOrSpawnCollectorBike(wave.driver, wave1Car);
          }
        } else {
          wave.driver.setObjKillPlayerAnyMeans($.player1);
        }
      }

      if (wave.inCarFlag === 1) {
        if (!$.player1.locateAnyMeansChar2D(wave.driver, 30.0, 30.0, false)) {
          if (!Car.IsDead(wave.car) && !wave.car.isInWater() && wave.driver.locateOnFootCar2D(wave.car, 30.0, 30.0, false)) {
            wave.driver.setObjEnterCarAsDriver(wave.car);
            if (gameTimer > wave.inCarTimer && !wave.car.isOnScreen() && !wave.driver.isOnScreen()) {
              wave.driver.setObjNoObj();
              carCoords = wave.car.getCoordinates();
              $.heading = wave.car.getHeading();
              wave.car.delete();
              wave.car = Car.Create(SANCHEZ, carCoords.x, carCoords.y, carCoords.z);
              wave.car.setHeading($.heading);
              wave.car.setOnlyDamagedByPlayer(true);
              wave.car.setChangeLane(false);
              wave.driver.warpIntoCar(wave.car);
              if (!Char.IsDead(wave.passenger) && wave.car.isPassengerSeatFree(0)) {
                wave.passenger = Char.CreateAsPassenger(wave.car, PedType.CivMale, SPECIAL02, 0);
                configureCollectorPed(wave.passenger, WeaponType.Shotgun, false);
                wave.passenger.followChar(wave.driver);
              }
            }
          } else {
            stealOrSpawnCollectorBike(wave.driver, wave1Car);
          }
        } else {
          wave.driver.setObjKillPlayerAnyMeans($.player1);
        }
      }
    } else if (wave.targetIdx >= 0) {
      updateOnFootTaxing(wave, target, gameTimer);
    }
  }

  updateCollectorTaunts(wave.driver, audio, gameTimer);
}

function handleWaveDriverDead(wave: CollectorWave, isFinalWave: boolean): boolean {
  let pickupCoords: Vec3, target: AssetTarget;

  wave.blip.remove();
  if (!Char.IsDead(wave.passenger)) {
    if (Char.DoesExist(wave.driver)) {
      pickupCoords = World.GetDeadCharPickupCoords(wave.driver);
      $.x = pickupCoords.x;
      $.y = pickupCoords.y;
      $.z = pickupCoords.z;
    }
    if (wave.passenger.locateAnyMeans2D($.x, $.y, 30.0, 30.0, false)) {
      wave.driver = wave.passenger;
      wave.passenger = -1 as unknown as Char;
      wave.cash = 0;
      wave.blip = Blip.AddForChar(wave.driver);
      wave.blip.changeColor(BlipColor.Red);
    } else {
      wave.passenger.markAsNoLongerNeeded();
      wave.passenger = -1 as unknown as Char;
    }
    return false;
  }

  if (isFinalWave) {
    return true;
  }

  if (!wave.deadHandled && wave.targetIdx >= 0) {
    target = ASSET_TARGETS[wave.targetIdx];
    if (getAssetDone(target.id) === 1 || (getAssetCashRemoved(target.id) === 0 && getAssetDone(target.id) === 2)) {
      setAssetDone(target.id, 0);
    }
    wave.deadHandled = true;
    Text.PrintNow('CAP1B10', 5000, TextStyle.Middle);
  }
  return false;
}

function updateBikeIntroCutscene(wave1: CollectorWave, gameTimer: number): void {
  let coords: Vec3;

  if ($.done_bike_cutscene === 3) {
    if (!Camera.GetFadingStatus()) {
      $.player1.setControl(true);
      Game.SetEveryoneIgnorePlayer($.player1, false);
      Hud.SwitchWidescreen(false);
      Game.SetAllCarsCanBeDamaged(true);
      Camera.SetGenerateCarsAround(false);
      Camera.SetBehindPlayer();
      Camera.RestoreJumpcut();
      coords = $.player1.getCoordinates();
      Streaming.LoadScene(coords.x, coords.y, coords.z);
      Camera.SetFadingColor(0, 0, 1);
      Camera.DoFade(1500, Fade.In);
      if (!Char.IsDead(wave1.driver)) {
        wave1.blip = Blip.AddForChar(wave1.driver);
        wave1.blip.changeColor(BlipColor.Red);
      }
      $.player1.setMood(PlayerMood.Angry, 60000);
      $.done_bike_cutscene = 4;
    }
  } else if ($.done_bike_cutscene === 2) {
    if ($.cutscene_timer < gameTimer) {
      Camera.SetFadingColor(0, 0, 1);
      Camera.DoFade(1500, Fade.Out);
      $.done_bike_cutscene = 3;
    }
  } else if ($.done_bike_cutscene === 1) {
    if ($.cutscene_timer < gameTimer) {
      if (!Car.IsDead(wave1.car)) {
        Camera.PointAtCar(wave1.car, CameraMode.CamOnAString, SwitchType.JumpCut);
        $.cutscene_timer = gameTimer + 2000;
      }
      $.done_bike_cutscene = 2;
    }
  } else if ($.done_bike_cutscene === 0) {
    if ($.cutscene_timer < gameTimer) {
      $.player1.setControl(false);
      Game.SetEveryoneIgnorePlayer($.player1, true);
      Hud.SwitchWidescreen(true);
      Game.SetAllCarsCanBeDamaged(false);
      Camera.SetGenerateCarsAround(true);
      Camera.SetFixedPosition(-856.1546, -497.3885, 10.7677, 0.0, 0.0, 0.0);
      if (!Car.IsDead(wave1.car)) {
        Camera.PointAtCar(wave1.car, CameraMode.Fixed, SwitchType.JumpCut);
      }
      if (!Char.IsDead(wave1.driver)) {
        coords = wave1.driver.getCoordinates();
        $.x = coords.x;
        $.y = coords.y;
        $.z = coords.z;
      }
      Streaming.LoadScene($.x, $.y, $.z);
      $.cutscene_timer = gameTimer + 4000;
      Camera.SetFadingColor(0, 0, 1);
      Camera.DoFade(1500, Fade.In);
      Text.PrintNow('CAP1_B1', 20000, TextStyle.Middle);
      $.print_timer = gameTimer + 20000;
      $.done_bike_cutscene = 1;
    }
  }
}

async function playCap1Cutscene(): Promise<void> {
  let i: number;
  let csTime: number;

  Streaming.LoadSpecialCharacter(1, 'csplay');
  Streaming.LoadSpecialCharacter(2, 'cskelly');
  Streaming.LoadSpecialCharacter(3, 'printra');
  Streaming.LoadSpecialCharacter(4, 'printrb');
  Streaming.LoadSpecialCharacter(5, 'printrc');
  Streaming.SetAreaVisible(Interior.PrintWorks);
  Streaming.LoadScene(-1071.5597, -278.9497, 12.3606);
  Streaming.LoadAllModelsNow();

  while (
    !Streaming.HasSpecialCharacterLoaded(1) ||
    !Streaming.HasSpecialCharacterLoaded(2) ||
    !Streaming.HasSpecialCharacterLoaded(3) ||
    !Streaming.HasSpecialCharacterLoaded(4) ||
    !Streaming.HasSpecialCharacterLoaded(5)
  ) {
    await asyncWait(0);
  }

  Cutscene.Load('CAP_1');
  Camera.SetNearClip(0.1);
  Cutscene.SetOffset(-1064.103, -276.39, 11.066);

  $.cs_player = CutsceneObject.Create(SPECIAL01);
  $.cs_player.setAnim('csplay');
  $.cs_kelly = CutsceneObject.Create(SPECIAL02);
  $.cs_kelly.setAnim('cskelly');
  $.cs_buddy = CutsceneObject.Create(SPECIAL03);
  $.cs_buddy.setAnim('printra');
  $.cs_sonny = CutsceneObject.Create(SPECIAL04);
  $.cs_sonny.setAnim('printrb');
  $.cs_sgoona = CutsceneObject.Create(SPECIAL05);
  $.cs_sgoona.setAnim('printrc');

  World.ClearArea(-1059.8411, -278.7214, 10.4044, 1.0, true);
  $.player1.setCoordinates(-1059.8411, -278.7214, 10.4044);
  $.player1.setHeading(272.2088);

  Camera.SetFadingColor(0, 0, 1);
  Camera.DoFade(1500, Fade.In);
  World.SwitchRubbish(false);
  Streaming.Switch(true);
  Cutscene.Start();

  csTime = Cutscene.GetTime();
  for (i = 0; i < CAP1_CUTSCENE_LINES.length; i++) {
    while (csTime < CAP1_CUTSCENE_LINES[i].time) {
      await asyncWait(0);
      csTime = Cutscene.GetTime();
    }
    Text.PrintNow(CAP1_CUTSCENE_LINES[i].key, 10000, TextStyle.Middle);
  }

  while (csTime < 27367) {
    await asyncWait(0);
    csTime = Cutscene.GetTime();
  }
  Camera.SetFadingColor(0, 0, 1);
  Camera.DoFade(1500, Fade.Out);
  await asyncWait(1000);
  Text.ClearPrints();

  while (Camera.GetFadingStatus()) {
    await asyncWait(0);
  }
  while (!Cutscene.HasFinished()) {
    await asyncWait(0);
  }

  World.SwitchRubbish(true);
  Cutscene.Clear();
  Camera.SetBehindPlayer();

  for (i = 1; i <= 5; i++) {
    Streaming.UnloadSpecialCharacter(i);
  }
  Streaming.SetAreaVisible(Interior.MainMap);
  Streaming.LoadScene(-1059.8411, -278.7214, 10.4044);
}

export default async function () {
  let waves: CollectorWave[];
  let audio: AudioQueueState;
  let gameTimer: number;
  let firstLost: boolean, secondLost: boolean;

  waves = [createEmptyWave(), createEmptyWave(), createEmptyWave()];
  audio = {
    flags: new Array(AUDIO_NAMES.length).fill(0),
    timeouts: new Array(AUDIO_NAMES.length).fill(0),
    inUse: false,
    playerTauntIdx: 0,
    playerTauntTimer: 0,
    collectorTauntIdx: 0,
    collectorTauntTimer: 0,
  };

  await runMission(
    {
      name: 'CAP_1',
      textTable: 'CAP_1',
      reward: 30000,
      dropoff: { x: -1045.726, y: -292.454, z: 9.758, heading: 97.607 },
    },
    async () => {
      $.malibu_done = 0;
      $.boatyard_done = 0;
      $.showroom_done = 0;
      $.porn_done = 0;
      $.icecream_done = 0;
      $.taxifirm_done = 0;
      $.icecream_cash_pickup_removed = 0;
      $.taxifirm_cash_pickup_removed = 0;
      $.boatyard_cash_pickup_removed = 0;
      $.malibu_cash_pickup_removed = 0;
      $.showroom_cash_pickup_removed = 0;
      $.porn_cash_pickup_removed = 0;
      $.done_bike_cutscene = 0;
      $.cutscene_timer = 0;
      $.no_obj_timer = 0;

      await playCap1Cutscene();

      Streaming.LoadSpecialCharacter(1, 'MBA');
      Streaming.LoadSpecialCharacter(2, 'MBB');
      await loadModels(...MISSION_MODELS);
      while (!Streaming.HasSpecialCharacterLoaded(1) || !Streaming.HasSpecialCharacterLoaded(2)) {
        await asyncWait(0);
      }

      setupAssetTargets();
      spawnCollectorWave(waves[0], COLLECTOR_SPAWNS[0], false);
      $.collector1_car = waves[0].car;
      Char.SetEnterCarRangeMultiplier(10.0);

      while (true) {
        await asyncWait(0);
        gameTimer = Clock.GetGameTimer();
        $.game_timer = gameTimer;

        updateBikeIntroCutscene(waves[0], gameTimer);

        if (!Char.IsDead(waves[0].driver)) {
          updateCollectorWave(waves[0], waves[0].car, gameTimer, audio);
        } else {
          handleWaveDriverDead(waves[0], false);
        }

        if (!waves[1].spawned && Char.IsDead(waves[0].driver)) {
          spawnCollectorWave(waves[1], COLLECTOR_SPAWNS[1], true);
        }
        if (waves[1].spawned && Char.IsDead(waves[0].driver)) {
          if (!Char.IsDead(waves[1].driver)) {
            updateCollectorWave(waves[1], waves[0].car, gameTimer, audio);
          } else {
            handleWaveDriverDead(waves[1], false);
          }
        }

        if (!waves[2].spawned && Char.IsDead(waves[0].driver) && Char.IsDead(waves[1].driver)) {
          spawnCollectorWave(waves[2], COLLECTOR_SPAWNS[2], true);
        }
        if (waves[2].spawned && Char.IsDead(waves[0].driver) && Char.IsDead(waves[1].driver)) {
          if (!Char.IsDead(waves[2].driver)) {
            updateCollectorWave(waves[2], waves[0].car, gameTimer, audio);
          } else if (handleWaveDriverDead(waves[2], true)) {
            break;
          }
        }

        firstLost =
          $.showroom_done === 2 &&
          $.boatyard_done === 2 &&
          $.icecream_done === 2 &&
          $.taxifirm_done === 2;
        secondLost = $.malibu_done === 2 && $.porn_done === 2;
        if (firstLost && secondLost && waves[0].stage === 0 && waves[1].stage === 0 && waves[2].stage === 0) {
          Text.PrintNow('CAP1_B8', 5000, TextStyle.Middle);
          $.print_timer = gameTimer + 5000;
          FAIL('mission_failed');
        }

        updateAudioQueue(audio, gameTimer);
      }

      $.flag_finale_mission1_passed = 1;
      $.counter_contact_blip.remove();
      $.counter_contact_blip = Blip.AddShortRangeSpriteForCoord($.counterx, $.countery, $.counterz, $.the_counter_blip);
      $.printworks_cash_pickup.remove();
      $.printworks_cash_pickup = Pickup.CreateProtection(
        $.printbuyx,
        $.printbuyy,
        $.printbuyz,
        $.printworks_revenue,
        $.printworks_revenue
      );
    },
    () => {
      let i: number;

      restoreAssetCashPickups();
      for (i = 0; i < waves.length; i++) {
        waves[i].driver.removeElegantly();
        waves[i].passenger.removeElegantly();
        waves[i].blip.remove();
      }
      Streaming.UnloadSpecialCharacter(1);
      Streaming.UnloadSpecialCharacter(2);
      releaseModels(...MISSION_MODELS);
      $.icecream_blip.remove();
      $.taxifirm_blip.remove();
      $.boatyard_blip.remove();
      $.showroom_blip.remove();
      $.malibu_blip.remove();
      $.porn_blip.remove();
      Camera.SetGenerateCarsAround(false);
      StuckCarCheck.Remove($.collector1_car);
      $.timer_mobile_start = Clock.GetGameTimer();
    }
  );
}
