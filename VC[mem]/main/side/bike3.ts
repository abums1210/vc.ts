import {
  Button,
  DrivingMode,
  Fade,
  FollowRoute,
  Interior,
  PadId,
  PedStat,
  PedType,
  PlayerMood,
  ScriptSound,
  SwitchType,
  WeaponType,
} from "../../../.config/vc.enums.mts";
import {
  CutsceneLine,
  Vec3,
  loadModels,
  releaseModels,
  runCutscene,
  runMission,
  waitForFade,
} from "../../core/index.mts";
import { $, FAIL } from "../../utils";

interface CompoundBox {
  min: Vec3;
  max: Vec3;
}

interface InitialGuardSpec {
  pos: Vec3;
  model: number;
  routeId: number;
  routePoints: Vec3[];
  chatHeading: number;
}

interface AlarmZoneSpec {
  occMin: Vec3;
  occMax: Vec3;
  spawnPos: Vec3;
  runToX: number;
  runToY: number;
  runToZ: number;
  model: number;
  intervalMs: number;
  slotStart: number;
  slotCount: number;
}

interface ChaseCarSpec {
  pos: Vec3;
  heading: number;
  driverModel: number;
  passengerModel: number;
}

interface InitialGuardSlot {
  ped: Char;
  dead: boolean;
  aiSet: boolean;
  goingForAlarm: boolean;
}

interface AlarmGuardSlot {
  ped: Char | null;
  state: number; // 0: unused, 1: active, 2: dead/recyclable
}

interface Bike3State {
  bike: Car | null;
  stairBlip: Blip | null;
  bikeBlip: Blip | null;
  baseBlip: Blip | null;
  alarmSound: Sound | null;
  initialGuards: InitialGuardSlot[];
  alarmGuards: AlarmGuardSlot[];
  chaseGuards: Char[];
  zonePendingGuard: (Char | null)[];
  zonePendingState: number[]; // 0: ready, 1: running to post, 2: armed/reset
  blokesAlive: number;
  totalGuardsCreated: number;
  initialGuardsReady: number;
  alarmSounded: boolean;
  attackPlayer: boolean;
  timerStarted: boolean;
  playerInCompound: boolean;
  gotBikeOnce: boolean;
  locationOnBike: boolean;
  bikeBlipShownFirst: boolean;
  stairBlipOn: boolean;
  chaseSpawned: boolean;
  frameCounter: number;
}

const BIKE3_CUTSCENE_LINES: CutsceneLine[] = [
  { time: 4538, key: "BM3_A" },
  { time: 6581, key: "BM3_B" },
  { time: 8775, key: "BM3_C" },
  { time: 11662, key: "BM3_D" },
  { time: 14895, key: "BM3_E" },
  { time: 17616, key: "BM3_F" },
  { time: 22783, key: "BM3_G" },
  { time: 24681, key: "BM3_H" },
  { time: 28415, key: "BM3_I" },
];

const BIKE3_PREVIEW_MODELS: number[] = [
  doontoon50, road_downtown_new2, road_downtown02, ammunation_dt,
  doontoon19, dt_compound_roof, doontoon51, lodntoon28, ammu_windows1,
];

const BIKE3_MISSION_MODELS: number[] = [SGa, SGb, BKa, ANGEL, TEC9, M4, GANGBUR];

const STAIR_COORD: Vec3 = { x: -674.59, y: 1128.49, z: 10.08 };
const BIKE_SPAWN: Vec3 = { x: -700.08, y: 1300.14, z: 10.76 };
const BASE_COORD: Vec3 = { x: -596.63, y: 658.20, z: 10.06 };
const ALARM_POS: Vec3 = { x: -693.58, y: 1213.18, z: 23.16 };

const COMPOUND_AREAS: CompoundBox[] = [
  { min: { x: -642.32, y: 1198.51, z: 22.0 }, max: { x: -768.194, y: 1306.725, z: 30.0 } },
  { min: { x: -685.75, y: 1239.31, z: 9.0 }, max: { x: -768.194, y: 1306.725, z: 30.0 } },
  { min: { x: -753.43, y: 1213.0, z: 9.0 }, max: { x: -768.194, y: 1306.725, z: 30.0 } },
];

const INITIAL_GUARD_SPECS: InitialGuardSpec[] = [
  {
    pos: { x: -750.93, y: 1235.44, z: 23.73 },
    model: SGa,
    routeId: 0,
    chatHeading: 0.0,
    routePoints: [
      { x: -751.91, y: 1212.63, z: 23.17 },
      { x: -751.87, y: 1204.57, z: 23.17 },
      { x: -746.22, y: 1200.42, z: 23.17 },
      { x: -728.07, y: 1200.61, z: 23.17 },
      { x: -703.98, y: 1201.18, z: 23.17 },
      { x: -700.81, y: 1200.92, z: 23.17 },
      { x: -703.98, y: 1201.18, z: 23.17 },
      { x: -728.07, y: 1200.61, z: 23.17 },
      { x: -746.22, y: 1200.42, z: 23.17 },
      { x: -751.87, y: 1204.57, z: 23.17 },
      { x: -751.91, y: 1212.63, z: 23.17 },
      { x: -750.93, y: 1235.44, z: 23.73 },
    ],
  },
  {
    pos: { x: -659.81, y: 1257.07, z: 23.17 },
    model: SGa,
    routeId: 1,
    chatHeading: 0.0,
    routePoints: [
      { x: -659.65, y: 1239.53, z: 23.17 },
      { x: -659.42, y: 1214.94, z: 23.87 },
      { x: -659.33, y: 1202.42, z: 23.29 },
      { x: -670.12, y: 1202.51, z: 23.30 },
      { x: -689.49, y: 1201.52, z: 23.17 },
      { x: -689.02, y: 1201.12, z: 23.17 },
      { x: -689.49, y: 1201.52, z: 23.17 },
      { x: -670.12, y: 1202.51, z: 23.30 },
      { x: -659.33, y: 1202.42, z: 23.29 },
      { x: -659.42, y: 1214.94, z: 23.87 },
      { x: -659.65, y: 1239.53, z: 23.17 },
      { x: -659.81, y: 1257.07, z: 23.17 },
    ],
  },
  {
    pos: { x: -692.32, y: 1250.27, z: 10.20 },
    model: SGa,
    routeId: 2,
    chatHeading: 0.0,
    routePoints: [
      { x: -690.88, y: 1271.50, z: 10.76 },
      { x: -691.99, y: 1294.35, z: 10.76 },
      { x: -690.88, y: 1271.50, z: 10.76 },
      { x: -692.32, y: 1250.27, z: 10.20 },
    ],
  },
  {
    pos: { x: -757.70, y: 1214.37, z: 10.07 },
    model: SGb,
    routeId: 3,
    chatHeading: 0.0,
    routePoints: [
      { x: -756.20, y: 1227.72, z: 10.07 },
      { x: -755.89, y: 1243.83, z: 10.07 },
      { x: -755.94, y: 1257.21, z: 10.38 },
      { x: -755.68, y: 1275.26, z: 10.66 },
      { x: -755.44, y: 1287.88, z: 14.52 },
      { x: -755.68, y: 1275.26, z: 10.66 },
      { x: -755.94, y: 1257.21, z: 10.38 },
      { x: -755.89, y: 1243.83, z: 10.07 },
      { x: -756.20, y: 1227.72, z: 10.07 },
      { x: -757.70, y: 1214.37, z: 10.07 },
    ],
  },
  { pos: { x: -699.21, y: 1300.28, z: 10.76 }, model: SGa, routeId: -1, chatHeading: 66.98, routePoints: [] },
  { pos: { x: -701.04, y: 1300.24, z: 10.76 }, model: SGb, routeId: -1, chatHeading: 283.89, routePoints: [] },
];

const ALARM_SPAWN_ZONES: AlarmZoneSpec[] = [
  {
    occMin: { x: -695.11, y: 1301.01, z: 8.0 },
    occMax: { x: -688.96, y: 1294.68, z: 14.0 },
    spawnPos: { x: -690.84, y: 1298.62, z: 10.76 },
    runToX: -691.25,
    runToY: 1294.99,
    runToZ: 10.76,
    model: SGa,
    intervalMs: 4000,
    slotStart: 0,
    slotCount: 8,
  },
  {
    occMin: { x: -735.7, y: 1261.3, z: 8.0 },
    occMax: { x: -728.2, y: 1264.8, z: 14.0 },
    spawnPos: { x: -733.7, y: 1263.0, z: 10.8 },
    runToX: -730.6,
    runToY: 1262.8,
    runToZ: 10.8,
    model: SGb,
    intervalMs: 7000,
    slotStart: 8,
    slotCount: 8,
  },
];

const CHASE_CAR_SPECS: ChaseCarSpec[] = [
  { pos: { x: -783.346, y: 1367.562, z: 10.603 }, heading: 192.0, driverModel: SGb, passengerModel: SGa },
  { pos: { x: -791.841, y: 1376.640, z: 10.422 }, heading: 258.512, driverModel: SGa, passengerModel: SGb },
  { pos: { x: -295.967, y: 1255.681, z: 10.142 }, heading: 357.556, driverModel: SGa, passengerModel: SGb },
  { pos: { x: -585.145, y: 666.533, z: 9.917 }, heading: 286.737, driverModel: SGb, passengerModel: SGb },
];

const WARMUP_CHASE_POSITIONS: Vec3[] = [
  { x: -518.54, y: 694.10, z: 10.89 },
  { x: -296.53, y: 1254.60, z: 10.11 },
  { x: -857.96, y: 1137.78, z: 9.79 },
  { x: -604.24, y: 664.34, z: 9.91 },
];

let bike3State: Bike3State | null = null;

function removeBlipSafe(blip: Blip | null): null {
  if (blip) {
    blip.remove();
  }
  return null;
}

function isSkipPressed(): boolean {
  return Pad.IsButtonPressed(PadId.Pad1, Button.Cross) || Pad.IsButtonPressed(PadId.Pad1, Button.Start);
}

function isPlayerInCompound(): boolean {
  let i = 0;

  for (i = 0; i < COMPOUND_AREAS.length; i++) {
    if (
      $.player1.isInArea3D(
        COMPOUND_AREAS[i].min.x, COMPOUND_AREAS[i].min.y, COMPOUND_AREAS[i].min.z,
        COMPOUND_AREAS[i].max.x, COMPOUND_AREAS[i].max.y, COMPOUND_AREAS[i].max.z,
        false,
      )
    ) {
      return true;
    }
  }
  return false;
}

async function playRoofIntroPreview(): Promise<void> {
  let fadeStarted = false;

  $.player1.setControl(false);
  Game.SetEveryoneIgnorePlayer($.player1, true);
  Game.SetPoliceIgnorePlayer($.player1, true);

  await loadModels(...BIKE3_PREVIEW_MODELS);

  Camera.SetFadingColor(0, 0, 0);
  Hud.SwitchWidescreen(true);
  await asyncWait(1000);
  Camera.DoFade(1500, Fade.In);

  Text.PrintNow("BM3_1", 4000, 1);
  TIMERA = 0;
  while (TIMERA < 3500) {
    await asyncWait(0);
    if (isSkipPressed()) {
      return;
    }
  }

  Text.PrintNow("BM3_6", 6000, 1);
  TIMERA = 0;
  while (TIMERA < 5500) {
    await asyncWait(0);
    if (TIMERA >= 4000 && !fadeStarted) {
      Camera.DoFade(1500, Fade.Out);
      Text.ClearThisPrint("BM3_6");
      fadeStarted = true;
    } else if (TIMERA < 4000 && isSkipPressed()) {
      return;
    }
  }
  await waitForFade();

  Streaming.LoadScene(-675.93, 1116.28, 14.35);
  Camera.SetFixedPosition(-675.93, 1116.28, 14.35, 0.0, 0.0, 0.0);
  Camera.PointAtPoint(-675.81, 1117.19, 14.40, SwitchType.JumpCut);
  Camera.DoFade(2000, Fade.In);
  await waitForFade();

  Text.PrintNow("BM3_7", 5000, 1);
  TIMERB = 0;
  while (TIMERB < 4000) {
    await asyncWait(0);
    if (isSkipPressed()) {
      return;
    }
  }

  Camera.SetFixedPosition(-678.97, 1147.28, 25.48, 0.0, 0.0, 0.0);
  Camera.PointAtPoint(-678.65, 1148.22, 25.44, SwitchType.JumpCut);
  Text.PrintNow("BM3_8", 5000, 1);
  TIMERA = 0;
  while (TIMERA < 4000) {
    await asyncWait(0);
    if (isSkipPressed()) {
      return;
    }
  }
}

function setupInitialGuardsAI(state: Bike3State): void {
  let i = 0, p = 0;
  let slot: InitialGuardSlot;
  let spec: InitialGuardSpec;

  if (state.initialGuardsReady >= INITIAL_GUARD_SPECS.length) {
    return;
  }

  for (i = 0; i < INITIAL_GUARD_SPECS.length; i++) {
    slot = state.initialGuards[i];
    spec = INITIAL_GUARD_SPECS[i];
    if (slot.aiSet || Char.IsDead(slot.ped) || slot.ped.isWaitingForWorldCollision()) {
      continue;
    }

    slot.ped.clearThreatSearch();
    slot.ped.setThreatSearch(1);
    if (spec.routeId >= 0) {
      slot.ped.giveWeapon(WeaponType.Tec9, 30000);
      for (p = 0; p < spec.routePoints.length; p++) {
        Path.AddRoutePoint(spec.routeId, spec.routePoints[p].x, spec.routePoints[p].y, spec.routePoints[p].z);
      }
      slot.ped.setObjFollowRoute(spec.routeId, FollowRoute.Loop);
    } else {
      slot.ped.setHeading(spec.chatHeading);
      if (i === 5) {
        Game.SetCharsChatting(state.initialGuards[4].ped, slot.ped, 1000000);
      }
    }
    slot.aiSet = true;
    state.initialGuardsReady++;
  }
}

function updateInitialGuards(state: Bike3State, playerPos: Vec3): void {
  let i = 0, idx = state.frameCounter;
  let slot: InitialGuardSlot;
  let partnerDead = false;

  if (!state.playerInCompound) {
    if (state.gotBikeOnce) {
      for (i = 0; i < state.initialGuards.length; i++) {
        state.initialGuards[i].ped.markAsNoLongerNeeded();
      }
    }
    return;
  }

  if (idx >= state.initialGuards.length) {
    return;
  }

  slot = state.initialGuards[idx];
  if (slot.dead) {
    return;
  }

  if (Char.IsDead(slot.ped)) {
    state.blokesAlive--;
    if (slot.goingForAlarm) {
      state.attackPlayer = true;
    }
    slot.dead = true;
    return;
  }

  if (idx < 2) {
    partnerDead = state.initialGuards[idx === 0 ? 1 : 0].dead;
    if (!state.alarmSounded) {
      if (!slot.goingForAlarm && (slot.ped.hasSpottedPlayer($.player1) || partnerDead)) {
        Text.Print("INTRUDE", 5000, 1);
        slot.ped.setObjRunToCoord(ALARM_POS.x, ALARM_POS.y);
        slot.goingForAlarm = true;
      } else if (slot.goingForAlarm && slot.ped.locateStoppedOnFoot3D(ALARM_POS.x, ALARM_POS.y, ALARM_POS.z, 1.0, 1.0, 2.0, false)) {
        state.alarmSound = Sound.AddContinuous(ALARM_POS.x, ALARM_POS.y, ALARM_POS.z, ScriptSound.SoundBankAlarmLoop);
        state.attackPlayer = true;
        slot.ped.followPath(playerPos.x, playerPos.y, playerPos.z, idx === 0 ? 1.0 : 0.5, 1);
        slot.ped.setObjKillPlayerOnFoot($.player1);
        state.alarmSounded = true;
      }
    } else {
      slot.ped.followPath(playerPos.x, playerPos.y, playerPos.z, 0.5, 1);
      slot.ped.setObjKillPlayerOnFoot($.player1);
    }
  } else {
    if (!state.attackPlayer && slot.ped.hasSpottedPlayer($.player1)) {
      Text.Print("INTRUDE", 5000, 1);
      state.attackPlayer = true;
    }
    partnerDead = (idx === 4 && state.initialGuards[5].dead) || (idx === 5 && state.initialGuards[4].dead);
    if (state.attackPlayer || partnerDead) {
      slot.ped.followPath(playerPos.x, playerPos.y, playerPos.z, 0.5, 1);
      slot.ped.setObjKillPlayerOnFoot($.player1);
    }
  }
}

function updateAlarmReinforcements(state: Bike3State, playerPos: Vec3): void {
  let z = 0, i = 0, idx = 0;
  let zone: AlarmZoneSpec;
  let guard: Char | null = null;
  let slot: AlarmGuardSlot;
  let timerVal = 0;

  if (state.playerInCompound && state.totalGuardsCreated <= 29 && state.blokesAlive < 8) {
    for (z = 0; z < ALARM_SPAWN_ZONES.length; z++) {
      zone = ALARM_SPAWN_ZONES[z];
      if (state.zonePendingState[z] === 2) {
        if (z === 0) {
          TIMERB = 0;
        } else {
          TIMERA = 0;
        }
        state.zonePendingState[z] = 0;
      }

      timerVal = z === 0 ? TIMERB : TIMERA;
      if (
        state.zonePendingState[z] === 0 &&
        timerVal >= zone.intervalMs &&
        !World.IsAreaOccupied(zone.occMin.x, zone.occMin.y, zone.occMin.z, zone.occMax.x, zone.occMax.y, zone.occMax.z, false, true, true, false, false)
      ) {
        for (i = 0; i < zone.slotCount; i++) {
          slot = state.alarmGuards[zone.slotStart + i];
          if (slot.state === 0 || slot.state === 2) {
            World.ClearArea(zone.spawnPos.x, zone.spawnPos.y, zone.spawnPos.z, 4.0, false);
            guard = Char.Create(PedType.Gang3, zone.model, zone.spawnPos.x, zone.spawnPos.y, zone.spawnPos.z);
            slot.ped = guard;
            slot.state = 1;
            guard.setPersonality(PedStat.ToughGuy);
            guard.setHeading(174.08);
            guard.setObjRunToCoord(zone.runToX, zone.runToY);
            state.zonePendingGuard[z] = guard;
            state.zonePendingState[z] = 1;
            state.blokesAlive++;
            state.totalGuardsCreated++;
            break;
          }
        }
      }
    }
  }

  for (z = 0; z < ALARM_SPAWN_ZONES.length; z++) {
    if (state.zonePendingState[z] === 1) {
      zone = ALARM_SPAWN_ZONES[z];
      guard = state.zonePendingGuard[z];
      if (!guard || Char.IsDead(guard)) {
        state.zonePendingState[z] = 2;
      } else if (guard.locateOnFoot3D(zone.runToX, zone.runToY, zone.runToZ, 1.0, 1.0, 2.0, false)) {
        if (state.totalGuardsCreated > 29) {
          guard.setHealth(200);
          guard.giveWeapon(WeaponType.M4, 30000);
        } else {
          guard.giveWeapon(WeaponType.Tec9, 30000);
        }
        guard.followPath(playerPos.x, playerPos.y, playerPos.z, 0.5, 1);
        guard.setObjKillPlayerOnFoot($.player1);
        state.zonePendingState[z] = 2;
      }
    }
  }

  if (state.playerInCompound) {
    idx = state.frameCounter - 6;
    if (idx >= 0 && idx < state.alarmGuards.length) {
      slot = state.alarmGuards[idx];
      if (slot.state === 1 && slot.ped) {
        if (Char.IsDead(slot.ped)) {
          slot.ped.removeElegantly();
          state.blokesAlive--;
          slot.state = 2;
        } else {
          slot.ped.followPath(playerPos.x, playerPos.y, playerPos.z, 0.5, 1);
          slot.ped.setObjKillPlayerOnFoot($.player1);
        }
      }
    }
  } else {
    for (i = 0; i < state.alarmGuards.length; i++) {
      guard = state.alarmGuards[i].ped;
      if (guard && !Char.IsDead(guard)) {
        guard.markAsNoLongerNeeded();
      }
    }
  }
}

function spawnChaseVans(state: Bike3State): void {
  let i = 0;
  let spec: ChaseCarSpec;
  let car: Car, driver: Char, passenger: Char;

  if (state.chaseSpawned) {
    return;
  }

  for (i = 0; i < CHASE_CAR_SPECS.length; i++) {
    spec = CHASE_CAR_SPECS[i];
    car = Car.Create(GANGBUR, spec.pos.x, spec.pos.y, spec.pos.z);
    car.setHeading(spec.heading);
    driver = Char.CreateInsideCar(car, PedType.Gang3, spec.driverModel);
    passenger = Char.CreateAsPassenger(car, PedType.Gang3, spec.passengerModel, 0);

    driver.clearThreatSearch();
    driver.setThreatSearch(1);
    driver.giveWeapon(WeaponType.Tec9, 30000);
    driver.setObjKillPlayerAnyMeans($.player1);

    passenger.clearThreatSearch();
    passenger.setThreatSearch(1);
    passenger.giveWeapon(WeaponType.Tec9, 30000);
    passenger.setObjKillPlayerAnyMeans($.player1);

    car.setForwardSpeed(30.0);
    car.setCruiseSpeed(40.0);
    state.chaseGuards.push(driver, passenger);
  }
  state.chaseSpawned = true;
}

async function playOutroDeliverBike(state: Bike3State): Promise<void> {
  let biker: Char;
  let bike: Car = state.bike!;

  state.bikeBlip = removeBlipSafe(state.bikeBlip);
  state.baseBlip = removeBlipSafe(state.baseBlip);

  Hud.SwitchWidescreen(true);
  $.player1.clearWantedLevel();
  $.player1.setControl(false);
  Game.SetPoliceIgnorePlayer($.player1, true);
  Game.SetEveryoneIgnorePlayer($.player1, true);
  Camera.SetFixedPosition(-607.076, 666.146, 13.891, 0.0, 0.0, 0.0);
  World.ClearArea(BASE_COORD.x, BASE_COORD.y, BASE_COORD.z, 1.0, false);
  Camera.PointAtPoint(-606.531, 665.364, 13.589, SwitchType.JumpCut);

  $.scplayer.setObjLeaveCar(bike);
  while ($.scplayer.isInCar(bike)) {
    await asyncWait(0);
    if (Car.IsDead(bike)) {
      Text.PrintNow("BM3_2", 5000, 1);
      FAIL("mission_failed");
    }
  }

  $.scplayer.setObjGotoCoordOnFoot(-594.99, 654.58);
  TIMERA = 0;
  while (!$.scplayer.locateOnFoot2D(-594.99, 654.58, 1.0, 1.0, false) && TIMERA <= 6000) {
    await asyncWait(0);
    if (Car.IsDead(bike)) {
      Text.PrintNow("BM3_2", 5000, 1);
      FAIL("mission_failed");
    }
  }

  $.scplayer.setObjNoObj();
  biker = Char.Create(PedType.Gang6, BKa, -608.72, 650.20, 10.06);
  biker.clearThreatSearch();
  biker.setRunning(true);
  $.scplayer.turnToFaceChar(biker);

  if (Car.IsDead(bike)) {
    Text.PrintNow("BM3_2", 5000, 1);
    FAIL("mission_failed");
  }
  biker.setObjEnterCarAsDriver(bike);

  TIMERA = 0;
  while (!biker.isInAnyCar()) {
    await asyncWait(0);
    if (Car.IsDead(bike)) {
      Text.PrintNow("BM3_2", 5000, 1);
      FAIL("mission_failed");
    }
    if (Char.IsDead(biker)) {
      FAIL("mission_failed");
    }
    if (TIMERA > 20000 && !biker.isInCar(bike)) {
      biker.warpIntoCar(bike);
    }
  }

  bike.setCruiseSpeed(30.0);
  bike.setDrivingStyle(DrivingMode.AvoidCars);
  bike.wanderRandomly();

  while (bike.isOnScreen() && TIMERA < 4000) {
    await asyncWait(0);
    if (Car.IsDead(bike)) {
      Text.PrintNow("BM3_2", 5000, 1);
      FAIL("mission_failed");
    }
    if (Char.IsDead(biker)) {
      FAIL("mission_failed");
    }
  }

  await asyncWait(3000);
  if (!Car.IsDead(bike)) {
    bike.setIdle();
  }
  biker.delete();
  bike.delete();
  state.bike = null;

  Hud.SwitchWidescreen(false);
  $.player1.setControl(true);
  Game.SetPoliceIgnorePlayer($.player1, false);
  Game.SetEveryoneIgnorePlayer($.player1, false);
  Camera.RestoreJumpcut();
}

async function runBike3Mission(): Promise<void> {
  let state: Bike3State = {
    bike: null,
    stairBlip: null,
    bikeBlip: null,
    baseBlip: null,
    alarmSound: null,
    initialGuards: [],
    alarmGuards: [],
    chaseGuards: [],
    zonePendingGuard: [null, null],
    zonePendingState: [0, 0],
    blokesAlive: 0,
    totalGuardsCreated: 0,
    initialGuardsReady: 0,
    alarmSounded: false,
    attackPlayer: false,
    timerStarted: false,
    playerInCompound: false,
    gotBikeOnce: false,
    locationOnBike: false,
    bikeBlipShownFirst: false,
    stairBlipOn: false,
    chaseSpawned: false,
    frameCounter: 0,
  };
  let i = 0;
  let warmCar: Car, warmDriver: Char, warmPass: Char;
  let guard: Char;
  let playerPos: Vec3;

  bike3State = state;
  for (i = 0; i < 16; i++) {
    state.alarmGuards.push({ ped: null, state: 0 });
  }

  World.SetExtraColors(15, false);
  await runCutscene({
    name: "bike_2",
    offset: { x: -602.052, y: 636.289, z: 10.636 },
    areaVisible: Interior.BikerBar,
    sceneLoadPos: { x: -597.02, y: 642.46, z: 11.0 },
    playerPos: { x: -597.25, y: 655.87, z: 10.06, heading: 0.0 },
    actors: [
      { slot: 1, specialId: SPECIAL01, model: "CSplay", anim: "CSplay" },
      { slot: 2, specialId: SPECIAL02, model: "CSbigm", anim: "CSbigm" },
      { slot: 3, specialId: SPECIAL03, model: "mserver", anim: "mserver" },
    ],
    lines: BIKE3_CUTSCENE_LINES,
    endTime: 37916,
  });
  World.ClearExtraColors(false);
  Streaming.SetAreaVisible(Interior.MainMap);
  Streaming.LoadScene(-597.25, 655.87, 10.06);

  $.player1.setMood(PlayerMood.PissedOff, 60000);

  await playRoofIntroPreview();

  Text.ClearPrints();
  Camera.DoFade(1500, Fade.Out);
  await waitForFade();

  Streaming.LoadScene(-597.25, 655.87, 10.06);
  Hud.SwitchWidescreen(false);
  $.player1.setControl(true);
  Game.SetEveryoneIgnorePlayer($.player1, false);
  Game.SetPoliceIgnorePlayer($.player1, false);
  Camera.RestoreJumpcut();
  Text.ClearThisPrint("BM3_8");
  releaseModels(...BIKE3_PREVIEW_MODELS);

  await loadModels(...BIKE3_MISSION_MODELS);

  state.alarmSound = Sound.AddContinuous(-702.16, 1215.37, 23.17, ScriptSound.SoundBankAlarmLoop);
  state.alarmSound.remove();
  state.alarmSound = null;

  for (i = 0; i < WARMUP_CHASE_POSITIONS.length; i++) {
    warmCar = Car.Create(GANGBUR, WARMUP_CHASE_POSITIONS[i].x, WARMUP_CHASE_POSITIONS[i].y, WARMUP_CHASE_POSITIONS[i].z);
    warmDriver = Char.CreateInsideCar(warmCar, PedType.Gang3, SGb);
    warmPass = Char.CreateAsPassenger(warmCar, PedType.Gang3, SGb, 0);
    warmDriver.delete();
    warmPass.delete();
    warmCar.delete();
  }

  Camera.SetFadingColor(0, 0, 0);
  await asyncWait(1000);
  Camera.DoFade(2000, Fade.In);

  state.stairBlip = Blip.AddForCoord(STAIR_COORD.x, STAIR_COORD.y, STAIR_COORD.z);
  state.stairBlipOn = true;

  state.bike = Car.Create(ANGEL, BIKE_SPAWN.x, BIKE_SPAWN.y, BIKE_SPAWN.z);
  state.bike.setCanRespray(false);
  state.bike.setHeading(180.0);

  for (i = 0; i < INITIAL_GUARD_SPECS.length; i++) {
    guard = Char.Create(
      PedType.Gang3,
      INITIAL_GUARD_SPECS[i].model,
      INITIAL_GUARD_SPECS[i].pos.x,
      INITIAL_GUARD_SPECS[i].pos.y,
      INITIAL_GUARD_SPECS[i].pos.z,
    );
    guard.clearThreatSearch();
    state.blokesAlive++;
    state.totalGuardsCreated++;
    state.initialGuards.push({
      ped: guard,
      dead: false,
      aiSet: false,
      goingForAlarm: false,
    });
  }

  while (!state.bike.locateStopped3D(BASE_COORD.x, BASE_COORD.y, BASE_COORD.z, 4.0, 4.0, 4.0, state.locationOnBike)) {
    await asyncWait(0);
    state.frameCounter = (state.frameCounter + 1) % 21;

    setupInitialGuardsAI(state);

    state.playerInCompound = isPlayerInCompound();
    if (state.playerInCompound) {
      $.player1.clearWantedLevel();
      if (state.stairBlipOn) {
        state.stairBlip = removeBlipSafe(state.stairBlip);
        state.stairBlipOn = false;
      }
      if (!state.gotBikeOnce && !state.bikeBlipShownFirst) {
        if (!Car.IsDead(state.bike)) {
          Text.PrintNow("BM3_9", 5000, 1);
          state.bikeBlip = Blip.AddForCar(state.bike);
          state.bikeBlipShownFirst = true;
        } else {
          Text.PrintNow("BM3_2", 5000, 1);
          FAIL("mission_failed");
        }
      }
    } else if (!state.gotBikeOnce) {
      if (state.bikeBlipShownFirst) {
        state.bikeBlip = removeBlipSafe(state.bikeBlip);
        state.bikeBlipShownFirst = false;
      }
      if (!state.stairBlipOn) {
        state.stairBlip = Blip.AddForCoord(STAIR_COORD.x, STAIR_COORD.y, STAIR_COORD.z);
        state.stairBlipOn = true;
      }
    }

    if (!state.chaseSpawned && state.gotBikeOnce && !state.playerInCompound) {
      spawnChaseVans(state);
    }

    if (state.chaseSpawned) {
      for (i = 0; i < state.chaseGuards.length; i++) {
        if (!Char.IsDead(state.chaseGuards[i])) {
          state.chaseGuards[i].setObjKillPlayerAnyMeans($.player1);
        }
      }
    }

    playerPos = $.player1.getCoordinates();
    updateInitialGuards(state, playerPos);

    if (Car.IsDead(state.bike)) {
      Text.PrintNow("BM3_2", 5000, 1);
      FAIL("mission_failed");
    }

    if ($.player1.isInCar(state.bike)) {
      if (!state.locationOnBike) {
        state.attackPlayer = true;
        state.bikeBlip = removeBlipSafe(state.bikeBlip);
        state.baseBlip = Blip.AddForCoord(BASE_COORD.x, BASE_COORD.y, BASE_COORD.z);
        Text.PrintNow("BM3_3", 5000, 1);
        state.gotBikeOnce = true;
        state.locationOnBike = true;
      }
    } else if (state.locationOnBike) {
      state.baseBlip = removeBlipSafe(state.baseBlip);
      state.bikeBlip = Blip.AddForCar(state.bike);
      Text.PrintNow("BM3_4", 5000, 1);
      state.locationOnBike = false;
    }

    if (state.attackPlayer) {
      if (!state.timerStarted) {
        TIMERB = 0;
        TIMERA = 0;
        state.timerStarted = true;
      }
      updateAlarmReinforcements(state, playerPos);
    }
  }

  await playOutroDeliverBike(state);

  $.flag_bikers_mission3_passed = 1;
  Stat.RegisterMissionPassed("BIKE_3");
  Stat.PlayerMadeProgress(1);
  Audio.PlayMissionPassedTune(1);
  $.player1.clearWantedLevel();
  Text.PrintWithNumberBig("M_PASS", 4000, 5000, 1);
  $.player1.addScore(4000);
  $.bikers_contact_blip.remove();
}

async function cleanupBike3(): Promise<void> {
  let i = 0;

  releaseModels(...BIKE3_PREVIEW_MODELS, ...BIKE3_MISSION_MODELS);
  for (i = 0; i < 4; i++) {
    Path.RemoveRoute(i);
  }

  if (bike3State) {
    if (bike3State.alarmSound) {
      bike3State.alarmSound.remove();
      bike3State.alarmSound = null;
    }
    bike3State.stairBlip = removeBlipSafe(bike3State.stairBlip);
    bike3State.bikeBlip = removeBlipSafe(bike3State.bikeBlip);
    bike3State.baseBlip = removeBlipSafe(bike3State.baseBlip);
    bike3State = null;
  }
}

export default async function () {
  await runMission(
    {
      name: "side/bike3.ts",
      textTable: "BIKE3",
      dropoff: { x: -609.723, y: 658.861, z: 9.908, heading: 279.440 },
    },
    runBike3Mission,
    cleanupBike3,
  );
}
