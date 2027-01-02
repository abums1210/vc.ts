import { $, FAIL } from "../../utils";
import { loadModels, releaseModels, Vec3, Transform } from "../../core/index.mjs";
import {
  Button,
  CarLock,
  CounterDisplay,
  DrivingMode,
  Interior,
  PadId,
  PedType,
  ScriptSound,
  SwitchType,
  TempAction,
  TimerDirection,
} from "../../../.config/vc.enums.mts";

interface NascarSpec {
  model: number;
  component: number;
  spawn: Transform;
}

interface NascarSlot {
  spec: NascarSpec;
  car: Car | null;
  driver: Char | null;
  cpIndex: number;
  cpPos: Vec3;
  laps: number;
  resultScore: number;
  stuckPos: Vec3;
  stuckTimer: number;
  respawnTimer: number;
}

interface OvalringState {
  playerCar: Car | null;
  slots: NascarSlot[];
  playerCpIndex: number;
  playerCpPos: Vec3;
  playerResultScore: number;
  showcase: number;
  showcaseTimer: number;
  skipButtonReady: boolean;
  winningTextState: number;
  finishedTimer: number;
  lapTimerStart: number;
  bestLapTime: number;
  bestTimeLast: number;
  audioFlag: number;
  lastAudioClip: number;
  audioTimer: number;
  headingDone: boolean;
}

const RESPAWN_POS: Transform = { x: -1409.7168, y: 1144.9703, z: 266.3857, heading: 301.7480 };
const PLAYER_SPAWN: Transform = { x: -1411.9487, y: 1162.9200, z: 264.9160, heading: 271.2772 };
const STADIUM_EXIT: Transform = { x: -1102.7229, y: 1330.9585, z: 19.0290, heading: 274.1051 };
const PITSTOP_POS: Vec3 = { x: -1396.369, y: 1354.573, z: 265.0766 };
const EXIT_RING_POS: Vec3 = { x: -1414.7529, y: 1155.4344, z: 266.3521 };

const OVAL_CHECKPOINTS: readonly Vec3[] = [
  { x: -1288.976, y: 1190.669, z: 264.291 },
  { x: -1257.085, y: 1245.841, z: 264.296 },
  { x: -1296.749, y: 1306.123, z: 264.296 },
  { x: -1366.372, y: 1326.720, z: 264.296 },
  { x: -1419.235, y: 1327.060, z: 264.296 },
  { x: -1500.381, y: 1306.066, z: 264.296 },
  { x: -1540.008, y: 1245.841, z: 264.296 },
  { x: -1500.446, y: 1185.510, z: 264.296 },
  { x: -1419.234, y: 1164.330, z: 264.296 },
  { x: -1355.087, y: 1165.782, z: 264.296 },
];

const NASCAR_SPECS: readonly NascarSpec[] = [
  { model: HOTRINA, component: -1, spawn: { x: -1344.4868, y: 1172.7334, z: 263.8694, heading: 284.8876 } },
  { model: HOTRINA, component: 0, spawn: { x: -1343.4382, y: 1167.8365, z: 264.6195, heading: 281.5068 } },
  { model: HOTRINA, component: 1, spawn: { x: -1354.2965, y: 1170.2894, z: 263.9862, heading: 282.7367 } },
  { model: HOTRINA, component: 2, spawn: { x: -1352.8469, y: 1165.5270, z: 264.7497, heading: 284.2442 } },
  { model: HOTRINA, component: 3, spawn: { x: -1363.7577, y: 1169.0784, z: 264.0151, heading: 276.4275 } },
  { model: HOTRINA, component: 4, spawn: { x: -1363.6703, y: 1164.1503, z: 264.7848, heading: 277.8466 } },
  { model: HOTRINA, component: 5, spawn: { x: -1373.8792, y: 1168.6543, z: 264.0179, heading: 273.3020 } },
  { model: HOTRINB, component: 0, spawn: { x: -1374.5608, y: 1163.0554, z: 264.9375, heading: 272.9799 } },
  { model: HOTRINB, component: 1, spawn: { x: -1383.6681, y: 1167.9469, z: 264.1144, heading: 273.0015 } },
  { model: HOTRINB, component: 2, spawn: { x: -1383.5819, y: 1162.9030, z: 264.9546, heading: 269.9305 } },
  { model: HOTRINB, component: 3, spawn: { x: -1393.2231, y: 1167.7117, z: 264.1403, heading: 270.1651 } },
  { model: HOTRINB, component: 4, spawn: { x: -1393.1036, y: 1163.0526, z: 264.9140, heading: 270.3340 } },
  { model: HOTRINB, component: 5, spawn: { x: -1402.1838, y: 1167.1935, z: 264.2093, heading: 271.0722 } },
  { model: HOTRINA, component: -1, spawn: { x: -1402.3752, y: 1163.0569, z: 264.9016, heading: 266.2549 } },
  { model: HOTRINB, component: -1, spawn: { x: -1412.1112, y: 1167.2113, z: 264.2081, heading: 273.8779 } },
];

const HOTRING_AUDIO_CLIPS: readonly string[] = [
  "hot1", "hot2", "hot3", "hot4", "hot5",
  "hot6", "hot7", "hot8", "hot9", "hot10",
  "hot11", "hot12", "hot13", "hot14", "hot15",
  "cheer1", "cheer2", "cheer3", "cheer4", "ooh1", "ooh2", "cheer1",
];

function setupLeaderboardTextStyle(): void {
  Text.SetColor(180, 180, 180, 255);
  Text.SetJustify(true);
  Text.SetRightJustify(false);
  Text.SetWrapX(500.0);
  Text.SetProportional(true);
  Text.SetCenter(false);
  Text.SetBackground(false);
  Text.SetScale(0.6, 1.6);
}

function drawShadowedText2Num(x: number, y: number, key: string, n1: number, n2: number, scaleX?: number, scaleY?: number): void {
  setupLeaderboardTextStyle();
  if (scaleX !== undefined && scaleY !== undefined) {
    Text.SetScale(scaleX, scaleY);
  }
  Text.SetColor(0, 0, 0, 255);
  Text.DisplayWith2Numbers(x + 2.0, y + 2.0, key, n1, n2);
  setupLeaderboardTextStyle();
  if (scaleX !== undefined && scaleY !== undefined) {
    Text.SetScale(scaleX, scaleY);
  }
  Text.DisplayWith2Numbers(x, y, key, n1, n2);
}

function configureNascar(car: Car, headingDone: boolean): Char {
  let driver: Char = -1 as any;

  if (headingDone) {
    car.setHeading(RESPAWN_POS.heading);
  }
  car.lockDoors(CarLock.Locked);
  car.setProofs(false, true, true, false, false);
  car.setStraightLineDistance(5);
  car.setIdle();
  car.setDrivingStyle(DrivingMode.AvoidCars);
  car.setCruiseSpeed(100.0);

  driver = car.getDriver();
  if (+driver === -1) {
    driver = Char.CreateInsideCar(car, PedType.CivMale, WMYCR);
    driver.setCantBeDraggedOut(true);
  }
  return driver;
}

function spawnNascarSlot(spec: NascarSpec, headingDone: boolean): NascarSlot {
  let car: Car | null = null;
  let driver: Char | null = null;
  let pos: Vec3 = { x: 0, y: 0, z: 0 };

  if (spec.component >= 0) {
    Car.SetModelComponents(spec.model, spec.component, -1);
  }
  car = Car.Create(spec.model, spec.spawn.x, spec.spawn.y, spec.spawn.z);
  car.setHeading(spec.spawn.heading);
  pos = car.getCoordinates();
  driver = configureNascar(car, headingDone);

  return {
    spec,
    car,
    driver,
    cpIndex: 0,
    cpPos: pos,
    laps: 0,
    resultScore: 0,
    stuckPos: pos,
    stuckTimer: 0,
    respawnTimer: 0,
  };
}

function freezeAllCars(state: OvalringState, freeze: boolean): void {
  let i = 0;

  for (i = 0; i < state.slots.length; i++) {
    if (state.slots[i].car && !Car.IsDead(state.slots[i].car!)) {
      state.slots[i].car!.freezePosition(freeze);
    }
  }
  if (state.playerCar && !Car.IsDead(state.playerCar)) {
    state.playerCar.freezePosition(freeze);
  }
}

function updateNascarSlot(slot: NascarSlot, state: OvalringState, gameTimer: number): void {
  let pos: Vec3 = { x: 0, y: 0, z: 0 };
  let nextCp: Vec3 = OVAL_CHECKPOINTS[0];

  if (!slot.car || Car.IsDead(slot.car)) {
    slot.car?.markAsNoLongerNeeded();
    slot.driver?.markAsNoLongerNeeded();
    slot.car = null;
    slot.driver = null;

    if (!World.IsPointObscuredByAMissionEntity(RESPAWN_POS.x, RESPAWN_POS.y, RESPAWN_POS.z, 4.0, 4.0, 2.0)) {
      slot.car = Car.Create(slot.spec.model, RESPAWN_POS.x, RESPAWN_POS.y, RESPAWN_POS.z);
      slot.driver = configureNascar(slot.car, true);
      if (slot.laps < $.nascar_laps) {
        slot.laps = $.nascar_laps;
      }
      slot.cpIndex = 0;
      nextCp = OVAL_CHECKPOINTS[0];
      slot.cpPos = nextCp;
      slot.cpIndex = 1;
      slot.car.gotoCoordinates(nextCp.x, nextCp.y, nextCp.z);
      slot.car.setForwardSpeed(30.0);
    }
    return;
  }

  if (slot.car.locate3D(slot.cpPos.x, slot.cpPos.y, slot.cpPos.z, 24.0, 24.0, 24.0, false)) {
    nextCp = OVAL_CHECKPOINTS[slot.cpIndex];
    slot.cpPos = nextCp;
    slot.cpIndex = (slot.cpIndex + 1) % OVAL_CHECKPOINTS.length;
    if (slot.cpIndex === 0) {
      slot.laps++;
    }
    slot.car.gotoCoordinates(nextCp.x, nextCp.y, nextCp.z);
    slot.resultScore = slot.laps * 100 + slot.cpIndex;
  }

  if (slot.car.locate3D(slot.stuckPos.x, slot.stuckPos.y, slot.stuckPos.z, 3.0, 3.0, 3.0, false)) {
    if (slot.stuckTimer < gameTimer) {
      slot.car.setHealth(230);
    }
  } else {
    pos = slot.car.getCoordinates();
    slot.stuckPos = pos;
    slot.stuckTimer = gameTimer + 5000;
  }

  if (slot.car.locate3D(RESPAWN_POS.x, RESPAWN_POS.y, RESPAWN_POS.z, 5.0, 5.0, 3.0, false)) {
    if (slot.respawnTimer < gameTimer) {
      slot.car.setHealth(100);
      slot.car.markAsNoLongerNeeded();
      slot.driver?.markAsNoLongerNeeded();
      slot.car = null;
      slot.driver = null;
    }
  } else {
    slot.respawnTimer = gameTimer + 3000;
  }
}

function workOutPosition(state: OvalringState): number {
  let pos = 1;
  let i = 0;
  let slot: NascarSlot = state.slots[0];
  let carCoords: Vec3 = { x: 0, y: 0, z: 0 };
  let playerCoords: Vec3 = $.player1.getCoordinates();
  let carDist = 0.0;
  let playerDist = 0.0;

  for (i = 0; i < state.slots.length; i++) {
    slot = state.slots[i];
    if (state.playerResultScore < slot.resultScore) {
      pos++;
    } else if (state.playerResultScore === slot.resultScore && slot.car && !Car.IsDead(slot.car)) {
      carCoords = slot.car.getCoordinates();
      carDist = Math.GetDistanceBetweenCoords2D(carCoords.x, carCoords.y, state.playerCpPos.x, state.playerCpPos.y);
      playerDist = Math.GetDistanceBetweenCoords2D(playerCoords.x, playerCoords.y, state.playerCpPos.x, state.playerCpPos.y);
      if (playerDist > carDist) {
        pos++;
      }
    }
  }
  return pos;
}

function updateShowcaseIntro(state: OvalringState, gameTimer: number): void {
  let nextCp: Vec3 = OVAL_CHECKPOINTS[0];

  if (state.showcase < 5 && state.showcase > -1) {
    if (Pad.IsButtonPressed(PadId.Pad1, Button.Cross)) {
      if (state.skipButtonReady) {
        Text.ClearSmallPrints();
        state.showcaseTimer = gameTimer - 100;
        state.showcase = 5;
      }
    } else {
      state.skipButtonReady = true;
    }
  }

  if (state.showcase === -1) {
    state.winningTextState = 2;
    if (!Camera.GetFadingStatus()) {
      state.showcaseTimer = gameTimer + 3000;
      state.showcase = 0;
    }
  } else if (state.showcase === 0 && gameTimer > state.showcaseTimer) {
    Camera.SetFixedPosition(-1334.6658, 1172.5107, 266.2422, 0.0, 0.0, 0.0);
    Camera.PointAtPoint(-1335.6278, 1172.2643, 266.1259, SwitchType.JumpCut);
    state.showcaseTimer = gameTimer + 3000;
    state.showcase = 1;
  } else if (state.showcase === 1 && gameTimer > state.showcaseTimer) {
    Camera.SetFixedPosition(-1323.0051, 1328.0702, 270.0141, 0.0, 0.0, 0.0);
    Camera.PointAtPoint(-1323.9810, 1328.2347, 269.8705, SwitchType.JumpCut);
    Text.PrintNow("HOTR_02", 3500, 1);
    state.showcaseTimer = gameTimer + 3500;
    state.showcase = 2;
  } else if (state.showcase === 2 && gameTimer > state.showcaseTimer) {
    Camera.SetFixedPosition(-1378.5305, 1355.8339, 271.5822, 0.0, 0.0, 0.0);
    Camera.PointAtPoint(-1379.4496, 1355.7017, 271.2112, SwitchType.JumpCut);
    Text.Print("HOTR_03", 4500, 1);
    state.showcaseTimer = gameTimer + 4500;
    state.showcase = 3;
  } else if (state.showcase === 3 && gameTimer > state.showcaseTimer) {
    Camera.SetFixedPosition(-1394.7645, 1175.1836, 269.2010, 0.0, 0.0, 0.0);
    Camera.PointAtPoint(-1395.4738, 1174.4955, 269.0483, SwitchType.JumpCut);
    Text.PrintNow("HOTR_04", 4500, 1);
    state.showcaseTimer = gameTimer + 2500;
    state.showcase = 4;
  } else if (state.showcase === 4 && gameTimer > state.showcaseTimer) {
    Camera.SetFixedPosition(-1405.3292, 1161.4934, 270.4964, 0.0, 0.0, 0.0);
    Camera.PointAtPoint(-1406.1345, 1160.9611, 270.2356, SwitchType.Interpolation);
    state.showcaseTimer = gameTimer + 2000;
    state.showcase = 5;
  } else if (state.showcase === 5 && gameTimer > state.showcaseTimer) {
    Text.UseCommands(false);
    state.winningTextState = 0;
    Camera.SetBehindPlayer();
    Camera.RestoreJumpcut();
    Hud.SwitchWidescreen(false);
    Text.PrintBig("RACES_4", 1100, 4);
    Sound.AddOneOffSound(0.0, 0.0, 0.0, ScriptSound.SoundRaceStart3);
    state.showcaseTimer = gameTimer + 1000;
    state.showcase = 6;
  } else if (state.showcase === 6 && gameTimer > state.showcaseTimer) {
    Text.PrintBig("RACES_5", 1100, 4);
    Sound.AddOneOffSound(0.0, 0.0, 0.0, ScriptSound.SoundRaceStart2);
    state.showcaseTimer = gameTimer + 1000;
    state.showcase = 7;
  } else if (state.showcase === 7 && gameTimer > state.showcaseTimer) {
    Text.PrintBig("RACES_6", 1100, 4);
    Sound.AddOneOffSound(0.0, 0.0, 0.0, ScriptSound.SoundRaceStart1);
    state.showcaseTimer = gameTimer + 1000;
    state.showcase = 8;
  } else if (state.showcase === 8 && gameTimer > state.showcaseTimer) {
    if (state.playerCar && !Car.IsDead(state.playerCar)) {
      freezeAllCars(state, false);
      Text.PrintBig("RACES_7", 800, 4);
      Sound.AddOneOffSound(0.0, 0.0, 0.0, ScriptSound.SoundRaceStartGo);
      $.player1.setControl(true);
      Game.SetEveryoneIgnorePlayer($.player1, false);
      Game.SetAllCarsCanBeDamaged(true);
      Hud.DisplayNthCounterWithString($.players_nascar_health, CounterDisplay.Bar, 1, "HOTR_05");

      nextCp = OVAL_CHECKPOINTS[state.playerCpIndex];
      state.playerCpPos = nextCp;
      state.playerCpIndex = (state.playerCpIndex + 1) % OVAL_CHECKPOINTS.length;

      Hud.DisplayNthCounterWithString($.nascar_laps, CounterDisplay.Number, 2, "HOTR_06");
      Hud.DisplayNthCounterWithString($.position, CounterDisplay.Number, 3, "HOTR_09");
      Hud.DisplayTimerWithString($.$id.nascar_time, TimerDirection.Up, "HOTR_10");
      state.lapTimerStart = gameTimer;
      state.showcase = 9;
    }
  }
}

function renderLeaderboardOverlay(state: OvalringState): void {
  let mins = 0;
  let secs = 0;
  let ms = 0;
  let currentCar: Car | null = null;
  let key = "";

  if ($.player1.isInAnyCar()) {
    currentCar = $.player1.storeCarIsInNoSave();
    $.players_nascar_health = currentCar.getHealth();
    currentCar.setHealth($.players_nascar_health);
  }

  if (state.winningTextState > 2) {
    mins = Math.floor($.nascar_time / 60);
    secs = $.nascar_time - mins * 60;
    key = secs > 9 ? "HOTR_15" : "HOTR_16";
    drawShadowedText2Num(30.0, 230.0, key, mins, secs, 0.8, 2.0);
  }

  if ($.nascar_best_time === 999999) {
    setupLeaderboardTextStyle();
    Text.SetColor(0, 0, 0, 255);
    Text.Display(32.0, 302.0, "HOTR_19");
    setupLeaderboardTextStyle();
    Text.Display(30.0, 300.0, "HOTR_19");
  } else {
    mins = Math.floor($.nascar_best_time / 60);
    secs = $.nascar_best_time - mins * 60;
    if ($.nascar_best_time > state.bestTimeLast) {
      drawShadowedText2Num(30.0, 300.0, secs > 9 ? "HOTR_17" : "HOTR_18", mins, secs);
    } else {
      key = secs > 9 ? "HOTR_20" : "HOTR_21";
      setupLeaderboardTextStyle();
      Text.SetColor(0, 0, 0, 255);
      Text.DisplayWith2Numbers(32.0, 302.0, key, mins, secs);
      setupLeaderboardTextStyle();
      Text.SetColor(255, 128, 0, 255);
      Text.DisplayWith2Numbers(30.0, 300.0, key, mins, secs);
    }
  }

  setupLeaderboardTextStyle();
  Text.SetColor(0, 0, 0, 255);
  if ($.best_nascar_result === 999999) {
    Text.Display(32.0, 317.0, "HOTR_22");
    setupLeaderboardTextStyle();
    Text.Display(30.0, 315.0, "HOTR_22");
  } else if ($.best_nascar_result >= 1 && $.best_nascar_result <= 3) {
    key = $.best_nascar_result === 1 ? "HOTR_23" : $.best_nascar_result === 2 ? "HOTR_24" : "HOTR_25";
    Text.Display(32.0, 317.0, key);
    setupLeaderboardTextStyle();
    Text.Display(30.0, 315.0, key);
  } else if ($.best_nascar_result > 3 && $.best_nascar_result < 17) {
    Text.DisplayWithNumber(32.0, 317.0, "HOTR_26", $.best_nascar_result);
    setupLeaderboardTextStyle();
    Text.DisplayWithNumber(30.0, 315.0, "HOTR_26", $.best_nascar_result);
  }

  if (state.bestLapTime === 999999) {
    setupLeaderboardTextStyle();
    Text.SetColor(0, 0, 0, 255);
    Text.Display(32.0, 332.0, "HOTR_33");
    setupLeaderboardTextStyle();
    Text.Display(30.0, 330.0, "HOTR_33");
  } else {
    secs = Math.floor(state.bestLapTime / 1000);
    ms = Math.floor((state.bestLapTime - secs * 1000) / 10);
    drawShadowedText2Num(30.0, 330.0, ms > 9 ? "HOTR_27" : "HOTR_28", secs, ms);
  }
}

function updateCrowdAudio(state: OvalringState): void {
  let clipIdx = 0;

  if (TIMERA > 2500) {
    TIMERA = 0;
    if (state.audioFlag === 0) {
      state.audioFlag = 1;
    }
  }

  if (state.audioFlag === 3 && Audio.HasMissionAudioFinished(1)) {
    state.audioFlag = 0;
  } else if (state.audioFlag === 2 && Audio.HasMissionAudioLoaded(1)) {
    Audio.PlayMissionAudio(1);
    state.audioFlag = 3;
  } else if (state.audioFlag === 1) {
    clipIdx = Math.RandomIntInRange(0, HOTRING_AUDIO_CLIPS.length);
    if (clipIdx === state.lastAudioClip) {
      clipIdx = (clipIdx + 1) % HOTRING_AUDIO_CLIPS.length;
    }
    Audio.LoadMissionAudio(1, HOTRING_AUDIO_CLIPS[clipIdx] as any);
    state.lastAudioClip = clipIdx;
    state.audioFlag = 2;
  }
}

async function handleRaceFinish(state: OvalringState, gameTimer: number): Promise<boolean> {
  const rewards: readonly number[] = [5000, 1500, 500];
  const placeKeys: readonly string[] = ["HOTR_30", "HOTR_31", "HOTR_32"];
  let idx = 0;

  Hud.ClearCounter($.$id.players_nascar_health);
  Hud.ClearCounter($.$id.nascar_laps);
  Hud.ClearCounter($.$id.position);
  Hud.ClearTimer($.$id.nascar_time);

  if ($.best_nascar_result > $.position) {
    $.best_nascar_result = $.position;
  }
  $.nascar_time = Math.floor($.nascar_time / 1000);
  state.bestTimeLast = $.nascar_best_time;
  if ($.nascar_best_time > $.nascar_time) {
    $.nascar_best_time = $.nascar_time;
    Stat.RegisterFastestTime(20, $.nascar_best_time);
  }

  Stat.RegisterBestPosition(0, $.position);
  if ($.position >= 1 && $.position <= 3) {
    idx = $.position - 1;
    Text.PrintBig(placeKeys[idx], 6000, 5);
    Text.PrintWithNumberBig("HOTR_29", rewards[idx], 6000, 6);
    $.player1.addScore(rewards[idx]);
    if ($.position === 1 && $.done_ovalring_progress === 0) {
      Stat.PlayerMadeProgress(1);
      Stat.RegisterOddjobMissionPassed();
      $.done_ovalring_progress = 1;
    }
    Text.UseCommands(true);
    state.finishedTimer = gameTimer + 5000;
    state.winningTextState = 3;
    return false;
  }

  state.winningTextState = 0;
  Text.PrintNow("HOTR_13", 2000, 1);
  Camera.SetFadingColor(0, 0, 1);
  Camera.DoFade(1500, 0);
  while (Camera.GetFadingStatus()) {
    await asyncWait(0);
  }
  return true;
}

async function warpToStadiumExit(fadeDuration: number): Promise<void> {
  if (!$.player1.isPlaying()) {
    return;
  }

  Streaming.SetAreaVisible(Interior.MainMap);
  World.ClearExtraColors(false);
  Game.SetIsInStadium(false);
  Hud.DisplayRadar(true);
  while (!$.player1.isInAnyCar() && !$.player1.isOnFoot()) {
    await asyncWait(0);
  }
  if ($.player1.isInAnyCar()) {
    $.player1.warpFromCarToCoord(STADIUM_EXIT.x, STADIUM_EXIT.y, STADIUM_EXIT.z);
  } else {
    $.player1.setCoordinates(STADIUM_EXIT.x, STADIUM_EXIT.y, STADIUM_EXIT.z);
  }
  $.player1.setHeading(STADIUM_EXIT.heading);
  Streaming.LoadScene(STADIUM_EXIT.x, STADIUM_EXIT.y, STADIUM_EXIT.z);
  Camera.SetBehindPlayer();
  Camera.RestoreJumpcut();
  Camera.SetFadingColor(0, 0, 1);
  Camera.DoFade(fadeDuration, 1);
}

async function runOvalring(state: OvalringState): Promise<void> {
  let i = 0;
  let gameTimer = 0;
  let health = 0;
  let lapTimer = 0;
  let secs = 0;
  let ms = 0;
  let nextCp: Vec3 = OVAL_CHECKPOINTS[0];

  ONMISSION = 1;
  await asyncWait(0);
  if ($.done_ovalring_progress === 0) {
    Stat.RegisterMissionGiven();
  }
  Text.LoadMissionText("OVALRIG");

  $.nascar_laps = 0;
  $.nascar_time = 0;
  $.position = 0;
  $.players_nascar_health = 100;

  Streaming.SetAreaVisible(Interior.Ovalring);
  Game.SetIsInStadium(true);
  Hud.DisplayRadar(false);
  World.SetExtraColors(11, false);
  $.player1.setCoordinates(-1420.856, 1245.843, 251.379);

  await loadModels(WMYCR, HOTRINA, HOTRINB, HOTRING);
  Streaming.LoadScene(-1343.7432, 1151.8137, 275.7988);

  Camera.SetFixedPosition(-1318.2053, 1163.3895, 273.7596, 0.0, 0.0, 0.0);
  Camera.PointAtPoint(-1319.1184, 1163.7313, 273.5374, SwitchType.JumpCut);
  Hud.SwitchWidescreen(true);
  $.player1.setControl(false);
  Game.SetEveryoneIgnorePlayer($.player1, true);
  Game.SetAllCarsCanBeDamaged(false);

  for (i = 0; i < NASCAR_SPECS.length; i++) {
    state.slots.push(spawnNascarSlot(NASCAR_SPECS[i], false));
  }

  state.playerCar = Car.Create(HOTRING, PLAYER_SPAWN.x, PLAYER_SPAWN.y, PLAYER_SPAWN.z);
  state.playerCar.setHeading(PLAYER_SPAWN.heading);
  state.playerCar.setHealth(1250);
  state.playerCar.setProofs(false, true, true, false, false);
  state.playerCpPos = state.playerCar.getCoordinates();

  Camera.SetFadingColor(0, 0, 1);
  Camera.DoFade(1500, 1);
  await asyncWait(250);

  freezeAllCars(state, true);
  if ($.player1.isInAnyCar()) {
    $.player1.warpFromCarToCoord(-1504.1985, 1314.8457, 265.2744);
    await asyncWait(0);
  }
  if (!Car.IsDead(state.playerCar)) {
    $.player1.warpIntoCar(state.playerCar);
  }

  Text.PrintNow("HOTR_01", 8000, 1);
  state.headingDone = true;
  Text.UseCommands(true);
  TIMERA = 0;

  while (true) {
    await asyncWait(0);
    gameTimer = Clock.GetGameTimer();

    if ($.player1.locateOnFoot3D(EXIT_RING_POS.x, EXIT_RING_POS.y, EXIT_RING_POS.z, 1.5, 2.0, 1.5, true)) {
      Text.PrintNow("HOTR_14", 2500, 1);
      return FAIL("mission_failed");
    }

    updateShowcaseIntro(state, gameTimer);

    if (state.showcase === 9) {
      if (!state.playerCar || Car.IsDead(state.playerCar)) {
        Text.PrintNow("HOTR_12", 2000, 1);
        return FAIL("mission_failed");
      }

      if (state.playerCar.locateStopped3D(PITSTOP_POS.x, PITSTOP_POS.y, PITSTOP_POS.z, 9.0, 4.0, 5.0, true)) {
        if ($.player1.isSittingInCar(state.playerCar)) {
          health = Math.min(1250, state.playerCar.getHealth() + 5);
          state.playerCar.setHealth(health);
        }
      }
      $.players_nascar_health = Math.max(0, Math.floor((state.playerCar.getHealth() - 250) / 10));

      if ($.player1.locateInCar3D(state.playerCpPos.x, state.playerCpPos.y, state.playerCpPos.z, 24.0, 24.0, 24.0, false)) {
        nextCp = OVAL_CHECKPOINTS[state.playerCpIndex];
        state.playerCpPos = nextCp;
        state.playerCpIndex = (state.playerCpIndex + 1) % OVAL_CHECKPOINTS.length;
        if (state.playerCpIndex === 0) {
          $.nascar_laps++;
          lapTimer = gameTimer - state.lapTimerStart;
          secs = Math.floor(lapTimer / 1000);
          ms = Math.floor((lapTimer - secs * 1000) / 10);
          if (state.bestLapTime > lapTimer) {
            state.bestLapTime = lapTimer;
            Stat.RegisterFastestTime(21, state.bestLapTime);
            Text.PrintWith2NumbersNow(ms > 9 ? "HOTR_11" : "HOTR_34", secs, ms, 5000, 1);
          }
          state.lapTimerStart = gameTimer;
          Sound.AddOneOffSound(0.0, 0.0, 0.0, ScriptSound.SoundPartMissionComplete);
        }
      }

      state.playerResultScore = $.nascar_laps * 100 + state.playerCpIndex;
      for (i = 0; i < state.slots.length; i++) {
        updateNascarSlot(state.slots[i], state, gameTimer);
      }
      $.position = workOutPosition(state);
    } else {
      for (i = 0; i < state.slots.length; i++) {
        if (state.slots[i].car && !Car.IsDead(state.slots[i].car!)) {
          state.slots[i].car!.setTempAction(TempAction.Wait, 200);
        }
      }
    }

    if (state.winningTextState === 0 && $.nascar_laps === 12) {
      if (await handleRaceFinish(state, gameTimer)) {
        await warpToStadiumExit(1500);
        return;
      }
    }

    if (state.winningTextState > 1) {
      if (state.winningTextState === 4 && !Camera.GetFadingStatus()) {
        await warpToStadiumExit(1500);
        return;
      }
      if (state.winningTextState === 3 && state.finishedTimer < gameTimer) {
        Camera.DoFade(1500, 0);
        state.winningTextState = 4;
      }
      renderLeaderboardOverlay(state);
    }

    updateCrowdAudio(state);
  }
}

async function cleanupOvalring(state: OvalringState): Promise<void> {
  let i = 0;

  for (i = 0; i < state.slots.length; i++) {
    if (state.slots[i].driver && !Char.IsDead(state.slots[i].driver!)) {
      state.slots[i].driver!.delete();
    }
    if (state.slots[i].car && !Car.IsDead(state.slots[i].car!)) {
      state.slots[i].car!.delete();
    }
  }
  state.slots = [];

  if (state.playerCar && !Car.IsDead(state.playerCar)) {
    state.playerCar.delete();
  }
  state.playerCar = null;

  releaseModels(WMYCR, HOTRINA, HOTRINB, HOTRING);
  Hud.ClearCounter($.$id.players_nascar_health);
  Hud.ClearCounter($.$id.nascar_laps);
  Hud.ClearCounter($.$id.position);
  Hud.ClearTimer($.$id.nascar_time);
  Text.UseCommands(false);
  Game.SetIsInStadium(false);
  Hud.DisplayRadar(true);
  $.timer_mobile_start = Clock.GetGameTimer();
  Text.ClearHelp();
  ONMISSION = 0;
  Mission.Finish();
}

export default async function () {
  const state: OvalringState = {
    playerCar: null,
    slots: [],
    playerCpIndex: 0,
    playerCpPos: { x: 0, y: 0, z: 0 },
    playerResultScore: 0,
    showcase: -1,
    showcaseTimer: 0,
    skipButtonReady: false,
    winningTextState: 0,
    finishedTimer: 0,
    lapTimerStart: 0,
    bestLapTime: 999999,
    bestTimeLast: 0,
    audioFlag: 0,
    lastAudioClip: -1,
    audioTimer: 0,
    headingDone: false,
  };

  try {
    await runOvalring(state);
  } catch (e) {
    if ((e as any)?.message !== "mission_failed") {
      log("[!] Mission runtime error in side/ovalring.ts: " + (e instanceof Error ? e.message + "\n" + (e.stack || "") : e));
    }
    Camera.SetFadingColor(0, 0, 1);
    Camera.DoFade(1000, 0);
    while (Camera.GetFadingStatus()) {
      await asyncWait(0);
    }
    await warpToStadiumExit(1000);
  } finally {
    await cleanupOvalring(state);
  }
}
