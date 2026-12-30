import {
  AnimGroup,
  CarLock,
  CarMission,
  DrivingMode,
  Facing,
  Interior,
  PedStat,
  PedType,
  PickupType,
  PlayerMood,
  ScriptSound,
  SwitchType,
  TempAction,
  TextStyle,
  WaitState,
  WeaponType,
} from '../../../.config/vc.enums.mts';
import {
  loadModels,
  releaseModels,
  runCutscene,
  setFixedCamera,
  type Vec3,
} from '../../core/index.mts';
import { $, FAIL } from '../../utils';

interface GuardSpawnSpec {
  model: number;
  pos: Vec3;
  heading: number;
  weapon: WeaponType;
  ammo: number;
  waitState?: WaitState;
  isSniper?: boolean;
}

interface BaseGuardSpot {
  spawn: Vec3;
  guardPos: Vec3;
  heading: number;
  flag: number;
}

interface StuckState {
  flag: number;
  timerStart: number;
  pos: Vec3;
}

interface EscortSquad {
  isCar1: boolean;
  car: Car;
  guards: (Char | null)[];
  pedInCarFlag: number;
  intoCarFlag: number;
  locationCounter: number;
  arrivedFlag: number;
  speed: number;
  destCoord: Vec3;
  stuck: StuckState;
}

interface AudioCueState {
  flag: number;
  timeout: number;
  clip: string;
  gxt?: string;
  oneShot: boolean;
}

const COURIER_MODELS: number[] = [
  SENTINEL,
  COLT45,
  briefcase,
  MAVERICK,
  7,
  TEC9,
  HFORI,
  HFYBU,
  WFYRI,
  WFORI,
  BFYST,
  WFYBU,
  UZI,
  CHROMEGUN,
];

const BLOCKED_STEAL_MODELS: number[] = [116, 106, 122, 117, 97, 107];
const INITIAL_CONVOY_WP: Vec3 = { x: -1133.0615, y: -342.2911, z: 9.8989 };
const HELI_ORIGIN: Vec3 = { x: 408.1980, y: -1726.1954, z: 50.0 };
const HELI_LANDING: Vec3 = { x: -683.1377, y: -1566.9713, z: 11.4 };

const CAR1_GUARD_SPECS: GuardSpawnSpec[] = [
  { model: HFORI, pos: { x: -718.9443, y: -1530.9095, z: 11.2232 }, heading: 299.6208, weapon: WeaponType.Shotgun, ammo: 2 },
  { model: HFORI, pos: { x: -716.1127, y: -1533.7849, z: 11.2238 }, heading: 258.1555, weapon: WeaponType.Uzi, ammo: 9999, waitState: WaitState.SitIdle },
  { model: WFORI, pos: { x: -715.5613, y: -1535.6270, z: 11.2565 }, heading: 16.6536, weapon: WeaponType.Pistol, ammo: 9999, waitState: WaitState.PlayAnimChat },
  { model: WFYRI, pos: { x: -710.0019, y: -1543.7793, z: 11.4329 }, heading: 22.8506, weapon: WeaponType.Tec9, ammo: 9999, waitState: WaitState.LookAbout },
];

const CAR2_GUARD_SPECS: GuardSpawnSpec[] = [
  { model: WFORI, pos: { x: -681.0981, y: -1557.2467, z: 11.4438 }, heading: 334.7375, weapon: WeaponType.Uzi, ammo: 9999 },
  { model: WFYBU, pos: { x: -679.4094, y: -1559.0453, z: 11.4483 }, heading: 223.2479, weapon: WeaponType.Tec9, ammo: 9999 },
];

const CAR3_GUARD_SPECS: GuardSpawnSpec[] = [
  { model: HFORI, pos: { x: -718.4953, y: -1560.2139, z: 13.8580 }, heading: 14.0515, weapon: WeaponType.Shotgun, ammo: 2 },
  { model: WFYBU, pos: { x: -722.6389, y: -1557.0291, z: 13.8587 }, heading: 344.0981, weapon: WeaponType.Tec9, ammo: 9999 },
  { model: WFYRI, pos: { x: -721.5871, y: -1542.4771, z: 13.8572 }, heading: 344.0981, weapon: WeaponType.Uzi, ammo: 9999 },
  { model: WFYRI, pos: { x: -721.0208, y: -1548.8218, z: 11.4844 }, heading: 263.0088, weapon: WeaponType.Tec9, ammo: 9999 },
];

const SNIPER_SPECS: GuardSpawnSpec[] = [
  { model: BFYST, pos: { x: -703.3905, y: -1573.1348, z: 15.6165 }, heading: 312.8055, weapon: WeaponType.Sniper, ammo: 9999, isSniper: true },
  { model: BFYST, pos: { x: -671.9470, y: -1553.9062, z: 22.7296 }, heading: 3.9435, weapon: WeaponType.Sniper, ammo: 9999, isSniper: true },
  { model: BFYST, pos: { x: -722.8923, y: -1528.6473, z: 15.9040 }, heading: 331.8096, weapon: WeaponType.Sniper, ammo: 9999, isSniper: true },
  { model: BFYST, pos: { x: -728.5547, y: -1554.0133, z: 21.8729 }, heading: 275.5398, weapon: WeaponType.Sniper, ammo: 9999, isSniper: true },
];

const BASE_GUARD_SPOTS: BaseGuardSpot[] = [
  { spawn: { x: -987.1808, y: 266.6001, z: 7.7758 }, guardPos: { x: -974.2487, y: 262.6737, z: 10.2265 }, heading: 321.3187, flag: 0 },
  { spawn: { x: -985.7646, y: 266.4785, z: 7.7755 }, guardPos: { x: -969.0840, y: 282.6923, z: 10.2265 }, heading: 159.3190, flag: 0 },
  { spawn: { x: -984.2117, y: 266.6248, z: 7.7751 }, guardPos: { x: -969.8824, y: 263.6498, z: 10.2265 }, heading: 12.6357, flag: 0 },
  { spawn: { x: -982.5906, y: 266.5252, z: 7.7803 }, guardPos: { x: -977.6256, y: 277.8756, z: 10.2265 }, heading: 3.8761, flag: 0 },
];

let squad1: EscortSquad, squad3: EscortSquad;
let dockGuardsList: Char[] = [];
let snipersList: Char[] = [];
let audioCues: AudioCueState[] = [];
let courierCar1Distance = 0.0, courierCar2Distance = 0.0, courierCar3Distance = 0.0;
let courierCar2Speed = 0.0, courierCar2X = 0.0, courierCar2Y = 0.0;
let car2Stuck: StuckState = { flag: 0, timerStart: 0, pos: { x: 0, y: 0, z: 0 } };
let cnt2LeftDoorHeading = 0.0, cnt2RightDoorHeading = 0.0;

/** Spawn a dock guard or rooftop sniper with standard threat/animation flags. */
function spawnDockGuard(spec: GuardSpawnSpec): Char {
  let ped: Char;

  ped = Char.Create(PedType.Gang3, spec.model, spec.pos.x, spec.pos.y, spec.pos.z);
  ped.setHeading(spec.heading);
  ped.giveWeapon(spec.weapon, spec.ammo);
  ped.clearThreatSearch();
  ped.setThreatSearch(1);
  ped.setThreatSearch(4194304);
  ped.setThreatSearch(1048576);
  ped.setPersonality(PedStat.ToughGuy);
  ped.setRunning(true);
  if (spec.isSniper) {
    ped.setObjAimGunAtChar($.scplayer);
    ped.setStayInSamePlace(true);
    ped.setHeedThreats(true);
  } else {
    if (spec.waitState !== undefined) {
      ped.setWaitState(spec.waitState, 60000000);
    }
    ped.setObjGuardSpot(spec.pos.x, spec.pos.y, spec.pos.z);
    ped.setAnimGroup(AnimGroup.SexyWoman);
  }
  return ped;
}

/** Create one of the 3 Sentinel convoy cars with its initial settings. */
function createConvoyCar(pos: Vec3, primaryColor: number, lockOutPlayer: boolean): Car {
  let car: Car;

  car = Car.Create(SENTINEL, pos.x, pos.y, pos.z);
  car.changeColor(primaryColor, 0);
  car.setHeading(66.0);
  car.setCruiseSpeed(15.0);
  car.setDrivingStyle(DrivingMode.AvoidCars);
  car.setOnlyDamagedByPlayer(true);
  car.setChangeLane(false);
  car.setUpsidedownNotDamaged(true);
  if (lockOutPlayer) {
    car.lockDoors(CarLock.LockoutPlayerOnly);
  }
  car.setIdle();
  car.markAsConvoyCar(true);
  car.setMission(CarMission.StopForever);
  return car;
}

/** Play the Printworks intro cutscene (cnt_2) and stream mission assets. */
async function playIntroCutscene(): Promise<void> {
  await runCutscene({
    name: 'cnt_2',
    offset: { x: -1064.103, y: -276.39, z: 11.066 },
    areaVisible: Interior.PrintWorks,
    sceneLoadPos: { x: -1071.5597, y: -278.9497, z: 12.3606 },
    playerPos: { x: -1059.8411, y: -278.7214, z: 10.4044, heading: 272.2088 },
    fadeInMs: 1500,
    fadeOutMs: 1500,
    actors: [
      { slot: 1, specialId: SPECIAL01, model: 'csplay', anim: 'csplay' },
      { slot: 2, specialId: SPECIAL02, model: 'cskelly', anim: 'cskelly' },
      { slot: 3, specialId: SPECIAL03, model: 'csbuddy', anim: 'csbuddy' },
    ],
    lines: [
      { time: 1444, key: 'CNT2_B1' },
      { time: 3750, key: 'CNT2_B2' },
      { time: 7974, key: 'CNT2_B3' },
      { time: 9975, key: 'CNT2_B4' },
      { time: 14465, key: 'CNT2_B5' },
      { time: 18722, key: 'CNT2_B6' },
      { time: 22232, key: 'CNT2_B7' },
      { time: 28537, key: 'CNT2_B8' },
    ],
    endTime: 30268,
  });

  Camera.SetBehindPlayer();
  Streaming.SetAreaVisible(Interior.MainMap);
  Streaming.LoadScene(-1059.8411, -278.7214, 10.4044);
  $.player1.setMood(PlayerMood.Wisecracking, 60000);

  await loadModels(...COURIER_MODELS);
  Streaming.LoadAllModelsNow();
}

/** Spawn the courier helicopter, convoy cars, dock guards, and rooftop snipers. */
async function spawnDockEntities(): Promise<void> {
  let i: number, g1: (Char | null)[], g3: (Char | null)[];

  $.courier_heli = Car.Create(MAVERICK, HELI_ORIGIN.x, HELI_ORIGIN.y, HELI_ORIGIN.z);
  $.courier_heli.setLoadCollisionFlag(false);
  $.courier_heli.setForwardSpeed(10.0);

  $.courier_car2_guard3 = Char.CreateInsideCar($.courier_heli, PedType.Gang3, WFORI);
  $.courier_car2_guard3.giveWeapon(WeaponType.Tec9, 9999);
  $.courier_car2_guard3.clearThreatSearch();
  $.courier_car2_guard3.setThreatSearch(1);
  $.courier_car2_guard3.setThreatSearch(4194304);
  $.courier_car2_guard3.setPersonality(PedStat.ToughGuy);
  $.courier_car2_guard3.setRunning(true);
  $.courier_car2_guard3.setAnimGroup(AnimGroup.SexyWoman);
  $.courier_car2_guard3.setLoadCollisionFlag(false);

  $.courier = Char.CreateAsPassenger($.courier_heli, PedType.Gang3, HFYBU, 0);
  $.courier.giveWeapon(WeaponType.Shotgun, 6);
  $.courier.clearThreatSearch();
  $.courier.setThreatSearch(1);
  $.courier.setThreatSearch(4194304);
  $.courier.setPersonality(PedStat.ToughGuy);
  $.courier.setRunning(true);
  $.courier.setAnimGroup(AnimGroup.SexyWoman);
  $.courier.setLoadCollisionFlag(false);
  $.mission_blip = Blip.AddForChar($.courier);
  $.mission_blip.changeScale(3);

  $.courier_heli.gotoCoords(
    -649.6716,
    -1590.7273,
    40.0,
    15
  );
  $.courier_heli.setForwardSpeed(15.0);
  $.courier_flag = 1;

  Camera.DoFade(1500, 1);
  while (Camera.GetFadingStatus()) {
    await asyncWait(0);
  }

  Text.PrintNow('CNT2_01', 30000, TextStyle.Middle);
  $.docks_blip = Blip.AddForCoord(HELI_LANDING.x, HELI_LANDING.y, HELI_LANDING.z);

  Char.SetEnterCarRangeMultiplier(10.0);
  Char.SetThreatReactionRangeMultiplier(3.0);

  $.courier_car1 = createConvoyCar({ x: -707.2035, y: -1549.6058, z: 11.4769 }, 10, false);
  $.courier_car2 = createConvoyCar({ x: -708.8500, y: -1553.7223, z: 11.4936 }, 0, true);
  $.courier_car3 = createConvoyCar({ x: -710.5004, y: -1557.8105, z: 11.5109 }, 10, false);

  g1 = [];
  for (i = 0; i < CAR1_GUARD_SPECS.length; i++) {
    g1.push(spawnDockGuard(CAR1_GUARD_SPECS[i]));
  }
  $.courier_car1_guard1 = g1[0] as Char;
  $.courier_car1_guard2 = g1[1] as Char;
  $.courier_car1_guard3 = g1[2] as Char;
  $.courier_car1_guard4 = g1[3] as Char;

  $.courier_car2_guard1 = spawnDockGuard(CAR2_GUARD_SPECS[0]);
  $.courier_car2_guard2 = spawnDockGuard(CAR2_GUARD_SPECS[1]);

  g3 = [];
  for (i = 0; i < CAR3_GUARD_SPECS.length; i++) {
    g3.push(spawnDockGuard(CAR3_GUARD_SPECS[i]));
  }
  $.courier_car3_guard1 = g3[0] as Char;
  $.courier_car3_guard2 = g3[1] as Char;
  $.courier_car3_guard3 = g3[2] as Char;
  $.courier_car3_guard4 = g3[3] as Char;

  snipersList = [];
  for (i = 0; i < SNIPER_SPECS.length; i++) {
    snipersList.push(spawnDockGuard(SNIPER_SPECS[i]));
  }
  $.sniper1 = snipersList[0];
  $.sniper2 = snipersList[1];
  $.sniper3 = snipersList[2];
  $.sniper4 = snipersList[3];

  $.docks_guard = Char.Create(PedType.Gang3, WFYRI, -721.8732, -1500.1005, 10.3946);
  $.docks_guard.setHeading(44.3659);
  $.docks_guard.giveWeapon(WeaponType.Shotgun, 9999);
  $.docks_guard.setRunning(true);
  $.docks_guard.setPersonality(PedStat.ToughGuy);

  dockGuardsList = [
    ...g1.map((c) => c as Char),
    $.courier_car2_guard1,
    $.courier_car2_guard2,
    ...g3.map((c) => c as Char),
    ...snipersList,
  ];

  squad1 = {
    isCar1: true,
    car: $.courier_car1,
    guards: g1,
    pedInCarFlag: 0,
    intoCarFlag: 0,
    locationCounter: 0,
    arrivedFlag: 0,
    speed: 0.0,
    destCoord: { x: -963.9817, y: 322.1035, z: 10.1818 },
    stuck: { flag: 0, timerStart: 0, pos: { x: 0, y: 0, z: 0 } },
  };
  squad3 = {
    isCar1: false,
    car: $.courier_car3,
    guards: g3,
    pedInCarFlag: 0,
    intoCarFlag: 0,
    locationCounter: 0,
    arrivedFlag: 0,
    speed: 0.0,
    destCoord: { x: -984.1348, y: 322.0096, z: 10.1792 },
    stuck: { flag: 0, timerStart: 0, pos: { x: 0, y: 0, z: 0 } },
  };

  TIMERA = 3000;
  TIMERB = 3000;
  if (ONMISSION === 0) {
    $.courier_heli = Car.Create(MAVERICK, 408.1980, -1726.1954, 84.1376);
  }
}

/** Match a convoy car's speed to the distance ahead of a target car or the player. */
function slowCarNearTarget(car: Car, targetCar: Car | null): number {
  let targetPos: Vec3, carPos: Vec3, dx: number, dy: number, speed: number;

  if (targetCar === null) {
    targetPos = $.player1.getCoordinates();
  } else if (!Car.IsDead(targetCar)) {
    targetPos = targetCar.getCoordinates();
  } else {
    targetPos = { x: $.gosub_target_car_x, y: $.gosub_target_car_y, z: 0 };
  }
  $.gosub_target_car_x = targetPos.x;
  $.gosub_target_car_y = targetPos.y;

  carPos = car.getCoordinates();
  dx = carPos.x - targetPos.x;
  dy = carPos.y - targetPos.y;
  speed = Math.sqrt(dx * dx + dy * dy) + 3.0;
  if (speed > 100.0) {
    speed = 100.0;
  }
  if (speed < 0.0) {
    speed = 0.0;
  }
  car.setCruiseSpeed(speed);
  if (speed === 0.0) {
    car.setTempAction(TempAction.Wait, 100);
  }
  return speed;
}

/** Have a foot-stranded escort ped commandeer a nearby vehicle or attack on foot. */
function stealCarForPed(ped: Char): void {
  let pPos: Vec3, car: Car, carModel: number, carHealth: number, node: { nodeX: number; nodeY: number; nodeZ: number; angle: number }, charNode: { nodeX: number; nodeY: number; nodeZ: number };

  if ($.heading === 919.9) {
    $.car = Car.Create(SENTINEL, $.coord_1_x, $.coord_1_y, $.coord_1_z);
  }

  pPos = ped.getCoordinates();
  if ($.player1.locateAnyMeansChar2D(ped, 40.0, 40.0, false)) {
    $.car?.markAsNoLongerNeeded();
    car = World.GetRandomCarOfTypeInArea(pPos.x - 20.0, pPos.y - 20.0, pPos.x + 20.0, pPos.y + 20.0, -1) as any;
    $.car = car;
    if (+car === -1) {
      if (!Char.IsDead(ped)) {
        ped.setObjKillPlayerOnFoot($.player1);
      }
      return;
    }
    carModel = car.getModel();
    carHealth = car.getHealth();
    if (carHealth > 300 && !BLOCKED_STEAL_MODELS.includes(carModel)) {
      car.setCruiseSpeed(0.0);
      car.setTempAction(TempAction.Wait, 100);
      if (!Char.IsDead(ped)) {
        ped.setObjEnterCarAsDriver(car);
      }
    } else if (!Char.IsDead(ped)) {
      ped.setObjKillPlayerOnFoot($.player1);
    }
    return;
  }

  node = Path.GetClosestCarNodeWithHeading(pPos.x, pPos.y, pPos.z);
  if (!Camera.IsPointOnScreen(node.nodeX, node.nodeY, node.nodeZ, 3.0)) {
    if (!World.IsPointObscuredByAMissionEntity(node.nodeX, node.nodeY, node.nodeZ, 3.0, 3.0, 2.0)) {
      $.car?.markAsNoLongerNeeded();
      $.car = Car.Create(SENTINEL, node.nodeX, node.nodeY, node.nodeZ);
      $.car.setHeading(node.angle);
      if (!Char.IsDead(ped)) {
        ped.setObjEnterCarAsDriver($.car);
      }
    } else if (!Char.IsDead(ped) && ped.locateOnFoot3D(node.nodeX, node.nodeY, node.nodeZ, 3.0, 3.0, 2.0, false)) {
      charNode = Path.GetClosestCharNode(node.nodeX, node.nodeY, node.nodeZ);
      ped.setObjRunToCoord(charNode.nodeX, charNode.nodeY);
    }
  }
}

/** Check if a convoy car is flipped or stuck for > 8s and unstick/flee it. */
function checkCarStuck(car: Car, stuck: StuckState): void {
  let now: number, pos: Vec3, node: { nodeX: number; nodeY: number; nodeZ: number; angle: number };

  if (Car.IsDead(car)) {
    return;
  }
  now = Clock.GetGameTimer();

  if (car.isUpsidedown() && car.isStopped()) {
    if ($.player1.locateAnyMeansCar2D(car, 90.0, 90.0, false)) {
      car.setUpsidedownNotDamaged(false);
      stuck.flag = -9;
    } else if (!car.isOnScreen()) {
      pos = car.getCoordinates();
      node = Path.GetClosestCarNodeWithHeading(pos.x, pos.y, pos.z);
      if (!Camera.IsPointOnScreen(node.nodeX, node.nodeY, node.nodeZ, 4.0)) {
        car.setCoordinates(node.nodeX, node.nodeY, node.nodeZ);
        car.setHeading(node.angle);
      }
    }
  }

  if (car.locate3D(stuck.pos.x, stuck.pos.y, stuck.pos.z, 4.0, 4.0, 4.0, false)) {
    if (stuck.flag === 0) {
      stuck.timerStart = now;
      stuck.flag = 1;
    }
    if (stuck.flag === 1 && now - stuck.timerStart > 8000) {
      if ($.player1.locateAnyMeansCar2D(car, 90.0, 90.0, false)) {
        car.setUpsidedownNotDamaged(false);
        stuck.timerStart = now;
        stuck.flag = -9;
      } else if (!car.isOnScreen()) {
        pos = car.getCoordinates();
        node = Path.GetClosestCarNodeWithHeading(pos.x, pos.y, pos.z);
        if (
          !World.IsPointObscuredByAMissionEntity(node.nodeX, node.nodeY, node.nodeZ, 4.0, 4.0, 4.0) &&
          !Camera.IsPointOnScreen(node.nodeX, node.nodeY, node.nodeZ, 4.0)
        ) {
          car.setCoordinates(node.nodeX, node.nodeY, node.nodeZ);
          car.setHeading(node.angle);
          car.setOnPathToPlayer();
          stuck.timerStart = now;
          stuck.flag = 0;
        }
      }
    }
  } else {
    stuck.pos = car.getCoordinates();
    stuck.flag = 0;
  }
}

/** Keep escort squad followers grouped with their surviving squad leader. */
function maintainSquadGroup(squad: EscortSquad): void {
  let leader: Char | null, i: number, member: Char | null;

  leader = squad.guards[0];
  if (!leader || Char.IsDead(leader)) {
    return;
  }
  for (i = 1; i < squad.guards.length; i++) {
    member = squad.guards[i];
    if (!member) {
      continue;
    }
    if (Char.IsDead(member)) {
      member.markAsNoLongerNeeded();
      continue;
    }
    if (!member.isInCharsGroup(leader)) {
      if (member.locateAnyMeansChar2D(leader, 30.0, 30.0, false)) {
        member.followChar(leader);
      } else {
        member.setObjKillPlayerAnyMeans($.player1);
      }
    }
  }
}

/** Promote the next living squad member to leader when guards[0] dies. */
function promoteSquadLeader(squad: EscortSquad): void {
  let i: number, j: number, nextLeader: Char | null, follower: Char | null;

  squad.guards[0]?.markAsNoLongerNeeded();
  for (i = 1; i < squad.guards.length; i++) {
    nextLeader = squad.guards[i];
    if (nextLeader && !Char.IsDead(nextLeader)) {
      squad.guards[0] = nextLeader;
      squad.guards[i] = null;
      for (j = i + 1; j < squad.guards.length; j++) {
        follower = squad.guards[j];
        if (follower && !Char.IsDead(follower)) {
          follower.followChar(nextLeader);
          if (!follower.isInCharsGroup(nextLeader)) {
            follower.setObjKillPlayerAnyMeans($.player1);
          }
        }
      }
      return;
    }
    squad.guards[i]?.markAsNoLongerNeeded();
  }
}

/** Compute Euclidean 2D distance from a vehicle to the Triad base destination. */
function distToTriadDest(pos: Vec3, dest: Vec3): number {
  let dx: number, dy: number;

  dx = pos.x - dest.x;
  dy = pos.y - dest.y;
  return Math.sqrt(dx * dx + dy * dy);
}

/** Update escort squad 1 (lead car) or squad 3 (rear car). */
function tickEscortSquad(squad: EscortSquad): void {
  let leader: Char | null, pos: Vec3, health: number, fwdX: number, fwdY: number, dot: number;

  leader = squad.guards[0];
  if (!leader || Char.IsDead(leader)) {
    promoteSquadLeader(squad);
    return;
  }

  if (!leader.isInAnyCar()) {
    squad.pedInCarFlag = -1;
    if ($.courier_flag > 4) {
      if ($.player1.locateAnyMeansChar2D(leader, 40.0, 40.0, false)) {
        if (!$.player1.isInAnyCar() || $.player1.locateAnyMeansChar2D(leader, 25.0, 25.0, false)) {
          leader.setObjKillPlayerOnFoot($.player1);
        } else if (!Car.IsDead(squad.car) && leader.locateAnyMeansCar2D(squad.car, 20.0, 20.0, false)) {
          leader.setObjEnterCarAsDriver(squad.car);
        } else {
          stealCarForPed(leader);
        }
      } else if (!Car.IsDead(squad.car) && leader.locateAnyMeansCar2D(squad.car, 20.0, 20.0, false)) {
        leader.setObjEnterCarAsDriver(squad.car);
      } else {
        stealCarForPed(leader);
      }
      maintainSquadGroup(squad);
    }
    return;
  }

  squad.car.markAsNoLongerNeeded();
  squad.car = leader.storeCarIsInNoSave();
  pos = squad.car.getCoordinates();
  if (squad.isCar1) {
    $.courier_car1 = squad.car;
  } else {
    $.courier_car3 = squad.car;
  }

  if (squad.pedInCarFlag === -1) {
    if (squad.isCar1) {
      TIMERA = 0;
    } else {
      TIMERB = 0;
    }
    squad.pedInCarFlag = 0;
  }

  if (!squad.isCar1 && $.courier_flag === 9 && $.game_timer > $.next_car_timer) {
    squad.car.setCruiseSpeed(15.0);
    squad.speed = 15.0;
    squad.car.setDrivingStyle(DrivingMode.AvoidCars);
    if (squad.locationCounter === 0) {
      squad.car.gotoCoordinates(INITIAL_CONVOY_WP.x, INITIAL_CONVOY_WP.y, INITIAL_CONVOY_WP.z);
    } else {
      squad.car.gotoCoordinatesAccurate(squad.destCoord.x, squad.destCoord.y, squad.destCoord.z);
    }
    squad.stuck.flag = 0;
    squad.stuck.timerStart = $.game_timer;
    $.courier_flag = 10;
  }

  squad.car.setOnlyDamagedByPlayer(!$.player1.locateAnyMeansCar2D(squad.car, 15.0, 15.0, false));

  if (squad.pedInCarFlag === 0) {
    if ((squad.isCar1 && $.courier_flag > 4 && TIMERA > 2500) || (!squad.isCar1 && ($.courier_flag > 4 || $.security_warning === 1) && TIMERB > 2500)) {
      if ($.security_warning === 1) {
        squad.car.setCruiseSpeed(100.0);
        squad.speed = 100.0;
        squad.car.setDrivingStyle(DrivingMode.AvoidCars);
        squad.car.setMission(CarMission.RamPlayerFaraway);
        squad.stuck.timerStart = $.game_timer;
        squad.pedInCarFlag = 1;
        if (squad.isCar1) {
          squad.stuck.flag = 0;
          if ($.courier_flag === 7) {
            $.next_car_timer = $.game_timer + 250;
            $.courier_flag = 8;
          }
        }
      } else if ((squad.isCar1 && $.courier_flag > 6) || (!squad.isCar1 && $.courier_flag > 9)) {
        squad.car.setCruiseSpeed(15.0);
        squad.speed = 15.0;
        squad.car.setDrivingStyle(DrivingMode.AvoidCars);
        if (squad.locationCounter === 0) {
          squad.car.gotoCoordinates(INITIAL_CONVOY_WP.x, INITIAL_CONVOY_WP.y, INITIAL_CONVOY_WP.z);
        } else {
          squad.car.gotoCoordinatesAccurate(squad.destCoord.x, squad.destCoord.y, squad.destCoord.z);
        }
        squad.pedInCarFlag = 2;
        if (squad.isCar1) {
          squad.stuck.flag = 0;
          squad.stuck.timerStart = $.game_timer;
          if ($.courier_flag === 7) {
            $.courier_flag = 8;
            $.next_car_timer = $.game_timer + 750;
          }
        }
      }
    }
  }

  if (squad.isCar1) {
    if ($.player1.isInCar(squad.car)) {
      leader.setObjKillPlayerOnFoot($.player1);
    }
    if (squad.arrivedFlag === 0 && squad.car.locate2D(squad.destCoord.x, squad.destCoord.y, 3.0, 3.0, false)) {
      squad.arrivedFlag = 1;
    }
    if (squad.arrivedFlag === 0 && squad.speed !== 0.0) {
      checkCarStuck(squad.car, squad.stuck);
      if (squad.stuck.flag === -9) {
        leader.setObjFleeCar(squad.car);
        squad.stuck.flag = 0;
      }
    }
  }

  if (squad.pedInCarFlag <= 0) {
    return;
  }

  if (!squad.isCar1) {
    if ($.player1.isInCar(squad.car)) {
      leader.setObjKillPlayerOnFoot($.player1);
    }
    if ($.courier_flag > 9) {
      if (squad.arrivedFlag === 0 && squad.car.locate2D(squad.destCoord.x, squad.destCoord.y, 3.0, 3.0, false)) {
        squad.arrivedFlag = 1;
      }
      if (squad.arrivedFlag === 0 && squad.speed !== 0.0) {
        checkCarStuck(squad.car, squad.stuck);
        if (squad.stuck.flag === -9) {
          leader.setObjFleeCar(squad.car);
          squad.stuck.flag = 0;
        }
      }
      if ($.security_warning === 0) {
        if (squad.locationCounter === 0 && squad.car.locate2D(INITIAL_CONVOY_WP.x, INITIAL_CONVOY_WP.y, 10.0, 10.0, false)) {
          squad.car.gotoCoordinatesAccurate(squad.destCoord.x, squad.destCoord.y, squad.destCoord.z);
          squad.locationCounter = 1;
        }
        squad.speed = slowCarNearTarget(squad.car, $.courier_car2);
      }
    }
  }

  health = squad.car.getHealth();
  if ($.security_warning > 0 && squad.pedInCarFlag === 2) {
    squad.pedInCarFlag = 0;
  }
  if (!squad.isCar1 && $.security_warning === 0) {
    fwdX = squad.car.getForwardX();
    fwdY = squad.car.getForwardY();
    if (!Car.IsDead($.courier_car2)) {
      ({ x: courierCar2X, y: courierCar2Y } = $.courier_car2.getCoordinates());
    }
    pos = squad.car.getCoordinates();
    dot = fwdX * (pos.x - courierCar2X) + fwdY * (pos.y - courierCar2Y);
    if (dot > 0.0 && pos.y > courierCar2Y - 20.0) {
      squad.car.setCruiseSpeed(0.0);
      squad.car.setTempAction(TempAction.Wait, 100);
      squad.speed = 0.0;
    }
  }

  if (health < 900 && $.security_warning === 0 && squad.pedInCarFlag === 2) {
    squad.pedInCarFlag = 0;
    $.security_warning = 1;
  }
  if (health < 300) {
    leader.setObjFleeCar(squad.car);
  }

  if (squad.isCar1) {
    courierCar1Distance = distToTriadDest(pos, squad.destCoord);
    if ($.security_warning === 0) {
      if (squad.locationCounter === 0 && squad.car.locate2D(INITIAL_CONVOY_WP.x, INITIAL_CONVOY_WP.y, 10.0, 10.0, false)) {
        squad.car.gotoCoordinatesAccurate(squad.destCoord.x, squad.destCoord.y, squad.destCoord.z);
        squad.locationCounter = 1;
      }
      if (courierCar2Distance - courierCar1Distance > 20.0) {
        squad.car.setCruiseSpeed(0.0);
        squad.car.setTempAction(TempAction.Wait, 100);
        squad.speed = 0.0;
      } else {
        squad.car.setCruiseSpeed(15.0);
        squad.speed = 15.0;
      }
    }
  }

  if (squad.pedInCarFlag === 1 && !$.player1.isInAnyCar()) {
    squad.speed = slowCarNearTarget(squad.car, null);
    if ($.player1.locateAnyMeansCar2D(squad.car, 15.0, 15.0, false)) {
      leader.setObjKillPlayerOnFoot($.player1);
    }
  }
  maintainSquadGroup(squad);
}

/** Have courier car 2 occupants attack the player on foot when bailing out. */
function orderCar2OccupantsKillPlayer(): void {
  let occupants: Char[], i: number;

  occupants = [$.courier_car2_guard1, $.courier_car2_guard2, $.courier_car2_guard3, $.courier];
  for (i = 0; i < occupants.length; i++) {
    if (!Char.IsDead(occupants[i])) {
      occupants[i].setObjKillPlayerOnFoot($.player1);
    }
  }
}

/** Attempt to have a surviving car-2 guard pick up dropped plates and flee. */
function tryGuardGrabPlates(guard: Char, isGuard1: boolean, isGuard2: boolean, isGuard3: boolean): boolean {
  if (Char.IsDead(guard)) {
    return false;
  }
  guard.leaveGroup();
  guard.setObjNoObj();
  guard.setObjRunToCoord($.x, $.y);
  guard.setUsePednodeSeek(false);
  if (!guard.locateOnFoot2D($.x, $.y, 1.0, 1.0, false)) {
    return true;
  }

  $.mission_blip.remove();
  $.plates.remove();
  Text.PrintNow('CNT2_07', 5000, TextStyle.Middle);
  $.created_object_flag = 0;
  $.courier = guard;
  if (isGuard1) {
    $.courier_car2_guard1 = -1 as any;
  } else if (isGuard2) {
    $.courier_car2_guard2 = -1 as any;
  } else if (isGuard3) {
    $.courier_car2_guard3 = -1 as any;
  }
  $.courier_in_car = 0;
  $.courier_has_died = 1;
  $.courier_flag2 = 0;
  $.mission_blip = Blip.AddForChar($.courier);

  if (!Car.IsDead($.courier_car2) && $.courier_car2.isHealthGreater(400)) {
    $.courier.setObjEnterCarAsDriver($.courier_car2);
  } else {
    stealCarForPed($.courier);
  }
  return true;
}

/** Frame 1: dock guards boarding, gate guard AI, and courier arrival/death/plates. */
function tickDocksAndCourier(): void {
  let i: number, guard: Char, pos: Vec3;

  if ($.courier_flag > 4) {
    if (!squad1.guards[0] || Char.IsDead(squad1.guards[0])) {
      $.security_warning = 1;
    } else if (squad1.intoCarFlag === 0) {
      if (!Car.IsDead(squad1.car)) {
        for (i = 1; i < squad1.guards.length; i++) {
          if (squad1.guards[i] && !Char.IsDead(squad1.guards[i] as Char)) {
            (squad1.guards[i] as Char).followChar(squad1.guards[0]);
          }
        }
        if (!squad1.guards[0].isInAnyCar()) {
          squad1.guards[0].setObjEnterCarAsDriver(squad1.car);
          squad1.intoCarFlag = 1;
        }
      } else {
        $.security_warning = 1;
      }
    } else if ($.security_warning === 1) {
      if (squad1.guards[0].isInAnyCar()) {
        squad1.intoCarFlag = 2;
      } else if (squad1.intoCarFlag === 1) {
        squad1.guards[0].setObjNoObj();
        squad1.guards[0].setIdle();
        squad1.guards[0].setObjKillPlayerOnFoot($.player1);
        squad1.intoCarFlag = 2;
      }
    }

    if (!squad3.guards[0] || Char.IsDead(squad3.guards[0])) {
      $.security_warning = 1;
    } else if (squad3.intoCarFlag === 0) {
      if (!Car.IsDead(squad3.car)) {
        for (i = 1; i < squad3.guards.length; i++) {
          if (squad3.guards[i] && !Char.IsDead(squad3.guards[i] as Char)) {
            (squad3.guards[i] as Char).followChar(squad3.guards[0]);
          }
        }
        if (!squad3.guards[0].isInAnyCar()) {
          squad3.guards[0].setObjEnterCarAsDriver(squad3.car);
          squad3.intoCarFlag = 1;
        }
      } else {
        $.security_warning = 1;
      }
    } else if ($.security_warning === 1) {
      if (squad3.guards[0].isInAnyCar()) {
        squad3.intoCarFlag = 2;
      } else if (squad3.intoCarFlag === 1) {
        squad3.guards[0].setObjNoObj();
        squad3.guards[0].setIdle();
        squad3.guards[0].setObjKillPlayerOnFoot($.player1);
        squad3.intoCarFlag = 2;
      }
    }
  }

  if (!Char.IsDead($.docks_guard)) {
    if ($.player1.locateOnFoot2D(-725.096, -1499.147, 3.7, 3.0, false)) {
      if ($.docks_guard_counter === 0) {
        if (audioCues[3].flag === 0) {
          audioCues[3].flag = 1;
          audioCues[3].timeout = $.game_timer + 6000;
        }
        $.docks_guard.setObjGotoPlayerOnFoot($.player1);
        $.docks_guard_counter = 1;
      }
    } else if (
      $.player1.locateOnFoot2D(-706.433, -1512.958, 15.0, 15.0, false) ||
      $.player1.locateOnFoot2D(-723.606, -1515.598, 15.0, 15.0, false)
    ) {
      $.docks_guard.setObjKillPlayerOnFoot($.player1);
    } else if ($.docks_guard_counter === 1) {
      $.docks_guard.setObjNoObj();
      $.docks_guard_counter = 0;
    }

    if ($.player1.locateInCar2D(-725.096, -1499.147, 3.7, 3.0, false) && $.docks_guard_counter !== 2) {
      $.docks_guard.clearThreatSearch();
      $.docks_guard.setThreatSearch(1);
      $.docks_guard.setThreatSearch(4194304);
      $.docks_guard.setThreatSearch(1048576);
      $.players_car = $.player1.storeCarIsInNoSave();
      $.docks_guard.setObjDestroyCar($.players_car);
      $.docks_guard_counter = 2;
    }
  } else {
    $.docks_guard.markAsNoLongerNeeded();
    $.security_warning = 1;
  }

  for (i = 0; i < dockGuardsList.length; i++) {
    guard = dockGuardsList[i];
    if (Char.IsDead(guard)) {
      guard.markAsNoLongerNeeded();
      $.security_warning = 1;
    } else if ($.security_warning === 1 && $.courier_flag < 7) {
      guard.setObjKillPlayerOnFoot($.player1);
    }
  }

  if (!Char.IsDead($.courier)) {
    if ($.courier.isInAnyCar()) {
      $.courier_in_car = $.courier.isLeavingVehicleToDie() ? 0 : 1;
    } else {
      $.courier_in_car = 0;
      if ($.flee_car_timer > $.game_timer) {
        orderCar2OccupantsKillPlayer();
      }
    }

    if ($.courier_flag === 1 && $.courier.locateInCar3D(-649.6716, -1590.7273, 40.0, 5.0, 5.0, 5.0, false)) {
      if (!Car.IsDead($.courier_heli)) {
        $.courier_heli.gotoCoords(-664.9825, -1579.2522, 25.0, 15);
      }
      $.courier_flag = 2;
    } else if ($.courier_flag === 2 && $.courier.locateInCar3D(-664.9825, -1579.2522, 25.0, 5.0, 5.0, 5.0, false)) {
      if (!Car.IsDead($.courier_heli)) {
        $.courier_heli.gotoCoords(-679.1260, -1569.7916, 17.7605, 10);
      }
      $.courier_flag = 3;
    } else if ($.courier_flag === 3 && $.courier.locateInCar3D(-679.1260, -1569.7916, 17.7605, 5.0, 5.0, 5.0, false)) {
      if (!Car.IsDead($.courier_heli)) {
        $.courier_heli.gotoCoords(HELI_LANDING.x, HELI_LANDING.y, HELI_LANDING.z, 5);
      }
      $.courier_flag = 4;
    } else if (
      $.courier_flag === 4 &&
      !Car.IsDead($.courier_heli) &&
      $.courier.locateAnyMeans3D(HELI_LANDING.x, HELI_LANDING.y, HELI_LANDING.z, 3.0, 3.0, 3.0, false) &&
      !$.courier_heli.isInAirProper()
    ) {
      if (!Car.IsDead($.courier_car2)) {
        $.courier.setObjLeaveAnyCar();
        if (!Char.IsDead($.courier_car2_guard1)) {
          $.courier_car2_guard1.followChar($.courier);
        }
        if (!Char.IsDead($.courier_car2_guard2)) {
          $.courier_car2_guard2.followChar($.courier);
        }
        if (!Char.IsDead($.courier_car2_guard3)) {
          $.courier_car2_guard3.followChar($.courier);
        }
        $.courier_flag = 5;
        Text.PrintNow('CNT2_08', 5000, TextStyle.Middle);
        $.docks_blip.remove();
      } else {
        $.courier_heli.gotoCoords(-679.1260, -1569.7916, 17.7605, 60);
        $.courier_flag = -1;
        $.security_warning = 1;
      }
    } else if ($.courier_flag === 5 && !$.courier.isInAnyCar()) {
      if (!Car.IsDead($.courier_car2)) {
        $.courier.setObjEnterCarAsDriver($.courier_car2);
        $.courier_flag = 6;
      } else {
        if (audioCues[2].flag === 0) {
          audioCues[2].flag = 1;
          audioCues[2].timeout = $.game_timer + 6000;
        }
        if (!Car.IsDead($.courier_heli)) {
          $.courier.setObjEnterCarAsDriver($.courier_heli);
          $.courier_flag = -1;
        }
      }
    } else if ($.courier_flag === 6 && $.courier.isInAnyCar()) {
      $.courier_flag = 7;
    } else if ($.courier_flag === -1 && !Car.IsDead($.courier_heli) && $.courier.isInCar($.courier_heli)) {
      $.courier_heli.gotoCoords(-664.9825, -1579.2522, 31.0306, 60);
      $.courier_flag = -2;
    } else if (
      $.courier_flag === -2 &&
      $.courier.locateInCar3D(-664.9825, -1579.2522, 31.0306, 5.0, 5.0, 5.0, false) &&
      !Car.IsDead($.courier_heli)
    ) {
      $.courier_heli.gotoCoords(-649.6716, -1590.7273, 40.0, 60);
      Text.PrintNow('CNT2_02', 5000, TextStyle.Middle);
      return FAIL('mission_failed');
    }

    if ($.courier_flag2 === 1) {
      $.courier.leaveGroup();
      if (!Char.IsDead($.courier_car2_guard1)) {
        $.courier_car2_guard1.leaveGroup();
      }
      if (!Char.IsDead($.courier_car2_guard2)) {
        $.courier_car2_guard2.leaveGroup();
      }
      if (!Char.IsDead($.courier_car2_guard3)) {
        $.courier_car2_guard3.leaveGroup();
      }
      $.courier.setObjRunToCoord(-973.9560, 317.3278);
      $.courier.setUsePednodeSeek(false);
      $.courier_flag2 = 2;
    } else if ($.courier_flag2 === 2 && $.courier.locateOnFoot2D(-973.9560, 317.3278, 1.5, 1.5, false)) {
      $.courier.setObjRunToCoord(-974.5215, 266.5887);
      $.courier.setUsePednodeSeek(false);
      $.courier_flag2 = 3;
    } else if ($.courier_flag2 === 3 && $.courier.locateOnFoot2D(-974.5215, 266.5887, 1.5, 1.5, false)) {
      $.courier.setObjRunToCoord(-987.1808, 266.6001);
      $.courier.setUsePednodeSeek(false);
      $.courier_flag2 = 4;
    } else if ($.courier_flag2 === 4 && $.courier.locateStoppedOnFoot2D(-987.1808, 266.6001, 1.5, 1.5, false)) {
      $.courier.setObjGuardSpot(-987.1808, 266.6001, 7.7758);
      $.courier.giveWeapon(WeaponType.Shotgun, 9999);
      $.courier.setHeading(270.0);
      $.courier_flag2 = 5;
    }
    return;
  }

  if ($.courier_in_car === 1) {
    Text.PrintNow('CNT2_04', 5000, TextStyle.Middle);
    return FAIL('mission_failed');
  }
  if ($.courier.isInWater()) {
    Text.PrintNow('CNT2_11', 5000, TextStyle.Middle);
    return FAIL('mission_failed');
  }

  $.security_warning = 1;
  if ($.created_object_flag === 0) {
    $.mission_blip.remove();
    if (!Char.DoesExist($.courier)) {
      Text.PrintNow('CNT2_04', 5000, TextStyle.Middle);
      return FAIL('mission_failed');
    }
    pos = World.GetDeadCharPickupCoords($.courier);
    $.x = pos.x;
    $.y = pos.y;
    $.z = pos.z;
    $.plates = Pickup.Create(briefcase, PickupType.Once, $.x, $.y, $.z);
    $.mission_blip = Blip.AddForPickup($.plates);
    Text.PrintNow('CNT2_06', 5000, TextStyle.Middle);
    $.courier_in_car = 2;
    $.created_object_flag = 1;
  }
}

/** Frame 2: courier car 2 drive-by shooter state machine, convoy spacing, and pursuit. */
function tickCourierCar2(): void {
  let seat: number, pos: Vec3, car1Pos: Vec3, fwdX: number, fwdY: number, dot: number, dx: number, dy: number, dist: number;

  if (Car.IsDead($.courier_car2)) {
    $.courier_car2_guard1.detachFromCar();
    $.courier_car2_guard2.detachFromCar();
    $.courier_car2_guard3.detachFromCar();
    $.shoot_from_car = 0;
    return;
  }

  ({ x: courierCar2X, y: courierCar2Y } = $.courier_car2.getCoordinates());

  if ($.shoot_from_car === 1) {
    if ($.shoot_from_car_counter === 1) {
      $.shoot_from_car_counter = 2;
    } else if ($.shoot_from_car_counter === 0 && $.game_timer > $.shoot_from_car_timer) {
      if (!Char.IsDead($.courier_car2_guard3) && $.courier_car2_guard3.isInCar($.courier_car2)) {
        $.shooting_char = $.courier_car2_guard3;
      }
      if (!Char.IsDead($.courier_car2_guard2) && $.courier_car2_guard2.isInCar($.courier_car2)) {
        $.shooting_char = $.courier_car2_guard2;
      }
      if (!Char.IsDead($.courier_car2_guard1) && $.courier_car2_guard1.isInCar($.courier_car2)) {
        $.shooting_char = $.courier_car2_guard1;
      }
      if (!Char.IsDead($.shooting_char) && $.shooting_char.isInCar($.courier_car2)) {
        pos = $.courier_car2.getCoordinates();
        $.shooting_char.warpFromCarToCoord(pos.x, pos.y, -10.0);
        $.shoot_from_car_counter = 1;
      }
    } else if ($.shoot_from_car_counter === 3) {
      if (!Char.IsDead($.shooting_char)) {
        if ($.player1.isInAnyCar()) {
          $.players_car = $.player1.storeCarIsInNoSave();
          $.shooting_char.setObjDestroyCar($.players_car);
        } else {
          $.shooting_char.setObjKillPlayerOnFoot($.player1);
        }
      } else {
        $.shoot_from_car = 0;
      }
    } else if ($.shoot_from_car_counter === 2 && !Char.IsDead($.shooting_char)) {
      $.shooting_char.attachToCar($.courier_car2, 0.0, -0.3, 0.8, Facing.Back, 360.0, WeaponType.Tec9);
      $.shoot_from_car_counter = 3;
    }
  } else if ($.shoot_from_car_counter > 0) {
    if (!Char.IsDead($.shooting_char)) {
      $.shooting_char.detachFromCar();
      seat = 0;
      while (!$.courier_car2.isPassengerSeatFree(seat)) {
        seat++;
      }
      if ($.shooting_char === $.courier_car2_guard1) {
        $.courier_car2_guard1.delete();
        $.courier_car2_guard1 = Char.CreateAsPassenger($.courier_car2, PedType.Gang3, WFORI, seat);
        $.shooting_char = $.courier_car2_guard1;
      } else if ($.shooting_char === $.courier_car2_guard2) {
        $.courier_car2_guard2.delete();
        $.courier_car2_guard2 = Char.CreateAsPassenger($.courier_car2, PedType.Gang3, WFYBU, seat);
        $.shooting_char = $.courier_car2_guard2;
      } else if ($.shooting_char === $.courier_car2_guard3) {
        $.courier_car2_guard3.delete();
        $.courier_car2_guard3 = Char.CreateAsPassenger($.courier_car2, PedType.Gang3, WFORI, seat);
        $.shooting_char = $.courier_car2_guard3;
      }
      $.shooting_char.giveWeapon(WeaponType.Tec9, 9999);
      $.shooting_char.clearThreatSearch();
      $.shooting_char.setThreatSearch(1);
      $.shooting_char.setThreatSearch(4194304);
      $.shooting_char.setThreatSearch(1048576);
      $.shooting_char.setPersonality(PedStat.ToughGuy);
      $.shooting_char.setRunning(true);
      $.shoot_from_car_timer = $.game_timer + 500;
      $.shoot_from_car_counter = 0;
    } else {
      $.shooting_char.detachFromCar();
      $.shoot_from_car_counter = 0;
    }
  }

  if (!Char.IsDead($.courier) && $.courier.isInCar($.courier_car2) && $.security_warning === 1) {
    $.courier_flag = 8;
  }

  if ($.courier_flag === 8 && ($.game_timer > $.next_car_timer || $.security_warning === 1)) {
    $.courier_car2.setCruiseSpeed(15.0);
    courierCar2Speed = 15.0;
    $.courier_car2.setDrivingStyle(DrivingMode.AvoidCars);
    if ($.car2_location_counter === 0) {
      $.courier_car2.gotoCoordinates(INITIAL_CONVOY_WP.x, INITIAL_CONVOY_WP.y, INITIAL_CONVOY_WP.z);
      $.docks_guard.markAsNoLongerNeeded();
    } else {
      $.courier_car2.gotoCoordinatesAccurate(-971.6564, 322.1157, 10.1667);
    }
    car2Stuck.flag = 0;
    car2Stuck.timerStart = $.game_timer;
    $.next_car_timer = $.game_timer + 750;
    $.courier_flag = 9;
  }

  $.courier_car2.setOnlyDamagedByPlayer(!$.player1.locateAnyMeansCar2D($.courier_car2, 15.0, 15.0, false));

  if ($.car2_location_counter === 0 && $.courier_car2.locate2D(INITIAL_CONVOY_WP.x, INITIAL_CONVOY_WP.y, 10.0, 10.0, false)) {
    $.courier_car2.gotoCoordinatesAccurate(-971.6564, 322.1157, 10.1667);
    $.car2_location_counter = 1;
  }

  if ($.courier_flag > 8) {
    if ($.car2_arrived_flag === 0 && $.courier_car2.locate2D(-971.6564, 322.1157, 3.0, 3.0, false)) {
      $.car2_arrived_flag = 1;
    }
    if ($.car2_arrived_flag === 0) {
      if (courierCar2Speed !== 0.0) {
        checkCarStuck($.courier_car2, car2Stuck);
        if ($.security_warning > 0 && car2Stuck.flag === -9) {
          if (!Char.IsDead($.courier)) {
            $.courier.setObjFleeCar($.courier_car2);
          }
          car2Stuck.flag = 0;
        }
      }
    } else if ($.courier_flag2 === 0) {
      $.courier_flag2 = 1;
    }
  }

  $.courier_car2_health = $.courier_car2.getHealth();
  if ($.courier_car2_health < 990) {
    $.security_warning = 1;
  }

  if ($.courier_flag <= 8) {
    $.shoot_from_car = 0;
    return;
  }

  if ($.courier_car2_health < 300) {
    $.courier_car2.setCruiseSpeed(0.0);
    $.courier_car2.setTempAction(TempAction.Wait, 100);
    courierCar2Speed = 0.0;
    if (!Char.IsDead($.courier)) {
      $.courier.setObjFleeCar($.courier_car2);
    }
    $.flee_car_timer = $.game_timer + 5000;
    $.security_warning = 1;
  }

  if ($.security_warning === 0) {
    if (!Car.IsDead($.courier_car1)) {
      courierCar2Speed = slowCarNearTarget($.courier_car2, $.courier_car1);
      courierCar2Distance = distToTriadDest({ x: courierCar2X, y: courierCar2Y, z: 0 }, { x: -963.9817, y: 322.1035, z: 0 });
      fwdX = $.courier_car2.getForwardX();
      fwdY = $.courier_car2.getForwardY();
      car1Pos = $.courier_car1.getCoordinates();
      dot = fwdX * (courierCar2X - car1Pos.x) + fwdY * (courierCar2Y - car1Pos.y);
      if (dot > 0.0 && courierCar2Y > car1Pos.y - 20.0) {
        $.courier_car2.setCruiseSpeed(0.0);
        $.courier_car2.setTempAction(TempAction.Wait, 100);
        courierCar2Speed = 0.0;
      }
    } else {
      $.courier_car2.setCruiseSpeed(15.0);
      courierCar2Speed = 15.0;
    }

    if (courierCar3Distance - courierCar2Distance > 20.0) {
      $.courier_car2.setCruiseSpeed(0.0);
      $.courier_car2.setTempAction(TempAction.Wait, 100);
      courierCar2Speed = 0.0;
    } else {
      $.courier_car2.setCruiseSpeed(15.0);
      courierCar2Speed = 15.0;
    }
    $.shoot_from_car = 0;
    return;
  }

  dx = $.player_x - courierCar2X;
  dy = $.player_y - courierCar2Y;
  dist = Math.sqrt(dx * dx + dy * dy);
  courierCar2Speed = 1000.0 / dist;
  if (courierCar2Speed > 50.0) {
    courierCar2Speed = 50.0;
  }
  if (courierCar2Speed < 20.0) {
    courierCar2Speed = 20.0;
  }
  $.courier_car2.setCruiseSpeed(courierCar2Speed);

  if (
    $.player1.locateInCarCar2D($.courier_car2, 20.0, 20.0, false) &&
    $.courier_car2.isUpright() &&
    !$.courier_car2.isStopped() &&
    courierCar2Speed > 15.0
  ) {
    if ($.courier_car2.hasBeenDamagedByWeapon(WeaponType.RammedByCar) && !$.courier_car2.isHealthGreater($.courier_car2_health_shoot)) {
      $.shoot_from_car = 0;
    } else {
      $.shoot_from_car = 1;
    }
    $.courier_car2.clearLastWeaponDamage();
    $.courier_car2_health_shoot = $.courier_car2.getHealth() - 25;
  } else {
    $.shoot_from_car = 0;
  }
}

/** Frame 3: Triad base gate doors and 4 shotgun defenders. */
function tickTriadBaseDoorsAndGuards(): void {
  let i: number, ped: Char, spot: BaseGuardSpot;

  if ($.car2_location_counter === 1 && $.sniper_dudes_counter === 0) {
    for (i = 0; i < BASE_GUARD_SPOTS.length; i++) {
      spot = BASE_GUARD_SPOTS[i];
      snipersList[i].markAsNoLongerNeeded();
      ped = Char.Create(PedType.Gang3, BFYST, spot.spawn.x, spot.spawn.y, spot.spawn.z);
      ped.giveWeapon(WeaponType.Shotgun, 9999);
      ped.clearThreatSearch();
      ped.setThreatSearch(1);
      ped.setThreatSearch(4194304);
      ped.setThreatSearch(1048576);
      ped.setPersonality(PedStat.ToughGuy);
      ped.setRunning(true);
      ped.setAnimGroup(AnimGroup.SexyWoman);
      snipersList[i] = ped;
      spot.flag = 0;
    }
    $.sniper1 = snipersList[0];
    $.sniper2 = snipersList[1];
    $.sniper3 = snipersList[2];
    $.sniper4 = snipersList[3];
    $.sniper_dudes_counter = 1;
  }

  if ($.sniper_dudes_counter === 1) {
    cnt2LeftDoorHeading = Math.min(90.0, cnt2LeftDoorHeading + 3.0);
    $.cnt2_left_door.setHeading(cnt2LeftDoorHeading);
    cnt2RightDoorHeading -= 3.0;
    if (cnt2RightDoorHeading < 0.0) {
      cnt2RightDoorHeading += 360.0;
    }
    if (cnt2RightDoorHeading < 270.0) {
      cnt2RightDoorHeading = 270.0;
    }
    $.cnt2_right_door.setHeading(cnt2RightDoorHeading);
    if (cnt2LeftDoorHeading === 90.0 && cnt2RightDoorHeading === 270.0) {
      $.sniper_dudes_counter = 2;
    }
  } else if ($.sniper_dudes_counter === 2) {
    if (
      !Char.IsDead($.courier) &&
      $.courier.isInArea3D(-991.591, 261.036, 7.775, -983.0, 271.96, 11.506, false) &&
      !$.player1.isInArea3D(-991.591, 261.036, 7.775, -981.068, 271.96, 11.506, false)
    ) {
      cnt2LeftDoorHeading = Math.max(0.0, cnt2LeftDoorHeading - 3.0);
      $.cnt2_left_door.setHeading(cnt2LeftDoorHeading);
      cnt2RightDoorHeading += 3.0;
      if (cnt2RightDoorHeading > 360.0) {
        cnt2RightDoorHeading = 0.0;
      }
      $.cnt2_right_door.setHeading(cnt2RightDoorHeading);
      if (cnt2LeftDoorHeading === 0.0 && cnt2RightDoorHeading === 0.0) {
        Text.PrintNow('CNT2_03', 5000, TextStyle.Middle);
        $.courier.delete();
        return FAIL('mission_failed');
      }
    }

    for (i = 0; i < BASE_GUARD_SPOTS.length; i++) {
      ped = snipersList[i];
      spot = BASE_GUARD_SPOTS[i];
      if (Char.IsDead(ped)) {
        continue;
      }
      if (spot.flag === 0) {
        ped.setObjGotoCoordOnFoot(-973.5972, 266.4069);
        if (ped.locateOnFoot2D(-973.5972, 266.4069, 1.0, 1.0, false)) {
          spot.flag = 1;
        }
      } else if (spot.flag === 1) {
        ped.setObjGotoCoordOnFoot(spot.guardPos.x, spot.guardPos.y);
        if (ped.locateStoppedOnFoot2D(spot.guardPos.x, spot.guardPos.y, 1.0, 1.0, false)) {
          ped.setObjGuardSpot(spot.guardPos.x, spot.guardPos.y, spot.guardPos.z);
          ped.setHeading(spot.heading);
          spot.flag = 2;
        }
      }
    }
  }
}

/** Update the 4 queued female-goon mission audio cues. */
function tickAudioCues(): void {
  let i: number, cue: AudioCueState;

  if ($.security_warning === 1 && audioCues[0].flag === 0 && $.is_audio_in_use === 0) {
    Audio.LoadMissionAudio(1, audioCues[0].clip as any);
    audioCues[0].flag = 2;
    $.is_audio_in_use = 1;
  }

  for (i = 0; i < audioCues.length; i++) {
    cue = audioCues[i];
    if (cue.flag === 0 || cue.flag === 4) {
      continue;
    }
    if (cue.flag === 3) {
      if (Audio.HasMissionAudioFinished(1)) {
        if (cue.gxt) {
          Text.ClearThisPrint(cue.gxt);
        }
        cue.flag = cue.oneShot ? 4 : 0;
        $.is_audio_in_use = 0;
      }
    } else if (cue.flag === 2) {
      if (Audio.HasMissionAudioLoaded(1)) {
        if (cue.gxt) {
          Text.PrintNow(cue.gxt, 5000, TextStyle.Middle);
        }
        Audio.PlayMissionAudio(1);
        cue.flag = 3;
      }
    } else if (cue.flag === 1 && i > 0) {
      if ($.is_audio_in_use === 0) {
        Audio.LoadMissionAudio(1, cue.clip as any);
        cue.flag = 2;
        $.is_audio_in_use = 1;
      } else if ($.game_timer > cue.timeout) {
        cue.flag = 0;
      }
    }
  }
}

/** Play the Printworks asset-acquired cutscene and award $5,000. */
async function playAssetAcquiredAndPass(): Promise<void> {
  Camera.SetFadingColor(0, 0, 1);
  Camera.DoFade(500, 0);
  $.player1.setControl(false);
  Game.SetEveryoneIgnorePlayer($.player1, true);
  Game.SetAllCarsCanBeDamaged(false);
  World.ClearArea($.printbuyx, $.printbuyy, $.printbuyz, 4.0, true);
  while (Camera.GetFadingStatus()) {
    await asyncWait(0);
  }

  $.printworks_cash_pickup = Pickup.CreateProtection($.printbuyx, $.printbuyy, $.printbuyz, $.printworks_revenue, $.printworks_revenue);
  Hud.SwitchWidescreen(true);

  setFixedCamera({ x: -1027.3385, y: -281.6154, z: 16.3511 }, { x: -1028.1625, y: -281.0542, z: 16.2730 }, SwitchType.JumpCut);
  Camera.SetFadingColor(0, 0, 1);
  Camera.DoFade(500, 1);
  while (Camera.GetFadingStatus()) {
    await asyncWait(0);
  }

  Audio.PlayMissionPassedTune(1);
  $.player1.clearWantedLevel();
  Text.PrintBig('CNT2_09', 5000, TextStyle.BlueMiddleSmaller);
  await asyncWait(5000);

  setFixedCamera({ x: -1056.3685, y: -273.4923, z: 12.0057 }, { x: -1057.2881, y: -273.8280, z: 11.8015 }, SwitchType.JumpCut);
  Text.PrintWithNumberNow('CNT2_10', $.printworks_revenue, 6000, TextStyle.Middle);
  await asyncWait(6000);

  Camera.SetFadingColor(0, 0, 1);
  Camera.DoFade(500, 0);
  while (Camera.GetFadingStatus()) {
    await asyncWait(0);
  }

  World.ClearArea(-1059.8411, -278.7214, 10.4044, 1.0, true);
  $.player1.setCoordinates(-1059.8411, -278.7214, 10.4044);
  $.player1.setHeading(272.2088);
  Camera.SetBehindPlayer();
  Camera.RestoreJumpcut();
  $.player1.setControl(true);
  Game.SetEveryoneIgnorePlayer($.player1, false);
  Game.SetAllCarsCanBeDamaged(true);
  Hud.SwitchWidescreen(false);

  $.counter_contact_blip.remove();
  $.counter_contact_blip = Blip.AddShortRangeSpriteForCoord($.counterx, $.countery, $.counterz, $.the_counter_blip);
  $.flag_counter_mission2_passed = 1;
  $.counter_60_percent++;
  Stat.RegisterMissionPassed('CNT_2');
  Stat.PlayerMadeProgress(1);
  $.player1.clearWantedLevel();
  Audio.PlayMissionPassedTune(1);
  Text.PrintWithNumberBig('M_PASS', 5000, 2500, TextStyle.Middle);
  $.player1.addScore(5000);
  Camera.SetFadingColor(0, 0, 1);
  Camera.DoFade(500, 1);
  await asyncWait(0);
}

async function runConvoyLoop(): Promise<void> {
  let pos: Vec3;

  while (true) {
    await asyncWait(0);
    pos = $.player1.getCoordinates();
    $.player_x = pos.x;
    $.player_y = pos.y;
    $.player_z = pos.z;
    $.game_timer = Clock.GetGameTimer();
    $.frame_counter = ($.frame_counter + 1) % 4;

    if ($.frame_counter === 0) {
      if ($.shoot_heli_down_flag === 0 && !Car.IsDead($.courier_heli) && $.player1.isInCar($.courier_heli)) {
        if (!Char.IsDead($.sniper1)) {
          $.sniper1.giveWeapon(WeaponType.Shotgun, 999);
          $.sniper1.setObjDestroyCar($.courier_heli);
        }
        if (!Char.IsDead($.sniper2)) {
          $.sniper2.giveWeapon(WeaponType.Shotgun, 999);
          $.sniper2.setObjDestroyCar($.courier_heli);
        }
        $.shoot_heli_down_flag = 1;
      }
      tickEscortSquad(squad1);
    }

    if ($.frame_counter === 1) {
      tickDocksAndCourier();
    }

    if ($.courier_in_car === 2) {
      if (!$.plates.hasBeenCollected()) {
        if (audioCues[1].flag === 0) {
          audioCues[1].flag = 1;
          audioCues[1].timeout = $.game_timer + 6000;
        }
        if (!tryGuardGrabPlates($.courier_car2_guard1, true, false, false)) {
          if (!tryGuardGrabPlates($.courier_car2_guard2, false, true, false)) {
            tryGuardGrabPlates($.courier_car2_guard3, false, false, true);
          }
        }
      } else {
        $.courier_in_car = 3;
      }
    }

    if ($.courier_has_died === 1 && $.courier_in_car === 1 && !Char.IsDead($.courier)) {
      $.courier_car2.markAsNoLongerNeeded();
      $.courier_car2 = $.courier.storeCarIsIn();
      $.courier_car2.setCruiseSpeed(15.0);
      courierCar2Speed = 15.0;
      $.courier_car2.setDrivingStyle(DrivingMode.AvoidCars);
      if ($.car2_location_counter === 0) {
        $.courier_car2.gotoCoordinates(INITIAL_CONVOY_WP.x, INITIAL_CONVOY_WP.y, INITIAL_CONVOY_WP.z);
      } else {
        $.courier_car2.gotoCoordinatesAccurate(-971.6564, 322.1157, 10.1667);
      }
      car2Stuck.flag = 0;
      car2Stuck.timerStart = $.game_timer;
      $.courier_has_died = 0;
    }

    if ($.courier_in_car === 3) {
      $.mission_blip.remove();
      Sound.AddOneOffSound(0.0, 0.0, 0.0, ScriptSound.SoundPartMissionComplete);
      Text.PrintNow('CNT2_05', 5000, TextStyle.Middle);
      $.mission_blip = Blip.AddForCoord($.counterx, $.countery, $.counterz);
      $.courier_in_car = 4;
    }

    if ($.courier_in_car === 4 && $.player1.locateAnyMeans3D($.counterx, $.countery, $.counterz, 1.5, 2.0, 2.0, true)) {
      await playAssetAcquiredAndPass();
      return;
    }

    if ($.courier_flag > 6 && !Char.IsDead($.sniper1) && !Car.IsDead($.courier_heli)) {
      if (
        $.fly_heli_away_flag === 0 &&
        !$.player1.isInCar($.courier_heli) &&
        $.courier_heli.locate3D(HELI_LANDING.x, HELI_LANDING.y, HELI_LANDING.z, 4.0, 4.0, 4.0, false)
      ) {
        $.sniper1.setObjEnterCarAsDriver($.courier_heli);
        $.fly_heli_away_flag = 1;
      } else if ($.fly_heli_away_flag === 1 && $.sniper1.isInCar($.courier_heli)) {
        $.courier_heli.gotoCoords(408.1980, -1726.1954, 84.1376, 50);
        $.courier_heli.markAsNoLongerNeeded();
        $.sniper1.markAsNoLongerNeeded();
        $.sniper2.markAsNoLongerNeeded();
        $.sniper3.markAsNoLongerNeeded();
        $.sniper4.markAsNoLongerNeeded();
        $.docks_guard.markAsNoLongerNeeded();
        $.fly_heli_away_flag = 2;
      }
    }

    if ($.frame_counter === 2) {
      tickCourierCar2();
    }

    if ($.frame_counter === 3) {
      tickEscortSquad(squad3);
      tickTriadBaseDoorsAndGuards();
    }

    tickAudioCues();
  }
}

async function body(): Promise<void> {
  ONMISSION = 1;
  Stat.RegisterMissionGiven();
  await asyncWait(0);

  Text.LoadMissionText('COUNT2');
  Shortcut.SetDropoffPointForMission(-1045.726, -292.454, 9.758, 97.607);

  $.game_timer = 0;
  $.courier_flag = 0;
  $.courier_flag2 = 0;
  $.courier_in_car = 0;
  $.next_car_timer = 0;
  $.flee_car_timer = 0;
  $.shoot_from_car = 0;
  $.shoot_from_car_counter = 0;
  $.created_object_flag = 0;
  $.security_warning = 0;
  $.courier_has_died = 0;
  $.fly_heli_away_flag = 0;
  $.car2_location_counter = 0;
  $.car2_arrived_flag = 0;
  $.shoot_heli_down_flag = 0;
  $.shoot_from_car_timer = 0;
  $.courier_car2_health_shoot = 0;
  $.sniper_dudes_counter = 0;
  $.docks_guard_counter = 0;
  $.is_audio_in_use = 0;
  $.frame_counter = 0;
  $.heading = 0.0;
  courierCar1Distance = 0.0;
  courierCar2Distance = 0.0;
  courierCar3Distance = 0.0;
  courierCar2Speed = 0.0;
  car2Stuck = { flag: 0, timerStart: 0, pos: { x: 0, y: 0, z: 0 } };
  cnt2LeftDoorHeading = 0.0;
  cnt2RightDoorHeading = 0.0;
  audioCues = [
    { flag: 0, timeout: 0, clip: 'CNT2_1', oneShot: true },
    { flag: 0, timeout: 0, clip: 'CNT2_2', oneShot: true },
    { flag: 0, timeout: 0, clip: 'CNT2_3', oneShot: false },
    { flag: 0, timeout: 0, clip: 'CNT2_4', gxt: 'CNT2_4', oneShot: false },
  ];

  await playIntroCutscene();
  await spawnDockEntities();
  await runConvoyLoop();
}

function cleanup(): void {
  ONMISSION = 0;
  $.mission_blip?.remove();
  $.docks_blip?.remove();
  releaseModels(...COURIER_MODELS);
  $.timer_mobile_start = Clock.GetGameTimer();
  $.cnt2_left_door.setHeading(0.0);
  $.cnt2_right_door.setHeading(0.0);
  Mission.Finish();
}

export default async function (): Promise<void> {
  try {
    await body();
  } catch (e) {
    if ((e as any)?.message !== 'mission_failed') {
      log(
        '[!] Mission runtime error in assets/count2.ts: ' +
          (e instanceof Error ? `${e.message}\n${e.stack || ''}` : String(e))
      );
    }
    Text.PrintBig('M_FAIL', 5000, TextStyle.Middle);
  } finally {
    cleanup();
  }
}
