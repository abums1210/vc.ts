import { $, FAIL } from "../../utils";
import { loadModels, releaseModels, Vec3, Transform } from "../../core/index.mjs";
import {
  BlipColor,
  CarLock,
  CarMission,
  CoronaType,
  CounterDisplay,
  DrivingMode,
  FlareType,
  Interior,
  PadId,
  Button,
  PedType,
  ScriptSound,
  SwitchType,
  TempAction,
  TimerDirection,
  WeatherType,
} from "../../../.config/vc.enums.mts";

interface BloodringCarSlot {
  car: Car;
  driver: Char;
  quadrant: number;
}

interface BloodringState {
  playerCar: Car | null;
  cars: BloodringCarSlot[];
  checkpointPos: Vec3;
  checkpointBlip: Blip | null;
  audioFlag: number;
  lastAudioClip: number;
  soundPlaying: boolean;
  lettingCarsDoStuff: boolean;
  playerQuadrant: number;
}

const PLAYER_SPAWN: Transform = { x: -1280.960, y: 994.860, z: 261.800, heading: 90.0 };
const STADIUM_EXIT: Transform = { x: -1101.0, y: 1331.0, z: 19.1, heading: 278.650 };

const BLOODRING_CAR_SPAWNS: readonly Transform[] = [
  { x: -1285.77, y: 1014.54, z: 263.0, heading: 104.4 },
  { x: -1299.50, y: 1030.74, z: 263.0, heading: 132.6 },
  { x: -1319.30, y: 1042.82, z: 263.0, heading: 135.4 },
  { x: -1349.33, y: 1054.47, z: 263.0, heading: 155.4 },
  { x: -1384.33, y: 1058.55, z: 263.0, heading: 173.2 },
  { x: -1293.77, y: 958.96, z: 263.0, heading: 60.5 },
  { x: -1418.77, y: 1057.54, z: 263.0, heading: 180.4 },
  { x: -1460.30, y: 1050.30, z: 263.0, heading: 242.9 },
  { x: -1499.77, y: 1029.54, z: 263.0, heading: 242.4 },
  { x: -1513.77, y: 986.54, z: 263.0, heading: 271.4 },
  { x: -1496.77, y: 959.54, z: 263.0, heading: 293.4 },
  { x: -1461.84, y: 938.32, z: 261.0, heading: 345.6 },
  { x: -1424.36, y: 931.29, z: 261.0, heading: 0.0 },
  { x: -1363.77, y: 932.44, z: 261.0, heading: 17.85 },
  { x: -1332.77, y: 940.30, z: 263.0, heading: 39.98 },
  { x: -1443.29, y: 933.86, z: 261.0, heading: 351.4 },
];

const GARAGE_RESPAWNS: readonly Transform[] = [
  { x: -1461.84, y: 938.32, z: 261.0, heading: 345.6 },
  { x: -1424.36, y: 933.86, z: 261.0, heading: 0.0 },
  { x: -1443.29, y: 931.29, z: 261.0, heading: 351.4 },
];

const BLOODRING_AUDIO_CLIPS: readonly string[] = [
  "race1", "race2", "race3", "race4", "race5",
  "race6", "race7", "race8", "race9", "race10",
  "race11", "race12", "race13", "race14", "race15",
  "cheer1", "cheer2", "cheer3", "cheer4", "ooh1", "ooh2",
];

function removeBlipSafe(blip: Blip | null): null {
  if (blip) {
    blip.remove();
  }
  return null;
}

function getQuadrant(x: number, y: number): number {
  if (x < -1384.0) {
    return y < 995.0 ? 1 : 2;
  }
  return y < 995.0 ? 3 : 4;
}

function findArenaCheckpoint(state: BloodringState): void {
  let rx = 0.0;
  let ry = 0.0;
  let rz = 0.0;
  let attempts = 0;

  for (attempts = 0; attempts < 64; attempts++) {
    rx = Math.RandomFloatInRange(-1290.0, -1508.0);
    ry = Math.RandomFloatInRange(939.0, 1052.0);
    rz = World.GetGroundZFor3DCoord(rx, ry, 275.8);
    if (rz >= 249.0 && rz <= 260.2) {
      break;
    }
  }

  state.checkpointPos = { x: rx, y: ry, z: rz };
  state.checkpointBlip = removeBlipSafe(state.checkpointBlip);
  state.checkpointBlip = Blip.AddForCoord(rx, ry, rz);
  state.checkpointBlip.changeColor(BlipColor.Yellow);
}

function spawnBloodringCar(slotIndex: number, spawn: Transform): BloodringCarSlot {
  const car = Car.Create(bloodrb, spawn.x, spawn.y, spawn.z);
  const driver = Char.CreateInsideCar(car, PedType.CivMale, WMYCR);

  car.setHeading(spawn.heading);
  car.setStraightLineDistance(255);
  driver.shutUp(true);
  StuckCarCheck.Add(car, 1.5, 4000);
  car.setDrivingStyle(DrivingMode.PloughThrough);
  car.setUpsidedownNotDamaged(true);
  if (slotIndex === 1 || slotIndex === 5) {
    car.setMission(CarMission.RamPlayerFaraway);
  }
  car.setCruiseSpeed(0.0);

  return {
    car,
    driver,
    quadrant: Math.floor(slotIndex / 4) + 1,
  };
}

function pickGarageRespawn(): Transform {
  let idx = 0;
  let candidate: Transform = GARAGE_RESPAWNS[0];
  let attempt = 0;

  for (attempt = 0; attempt < 12; attempt++) {
    idx = Math.RandomIntInRange(0, GARAGE_RESPAWNS.length);
    candidate = GARAGE_RESPAWNS[idx];
    if (!World.IsPointObscuredByAMissionEntity(candidate.x, candidate.y, candidate.z, 5.0, 5.0, 5.0)) {
      return candidate;
    }
  }
  return GARAGE_RESPAWNS[0];
}

function updateCrowdAudio(state: BloodringState): void {
  let clipIdx = 0;

  if (!state.soundPlaying) {
    return;
  }

  if (state.audioFlag === 0) {
    clipIdx = Math.RandomIntInRange(0, BLOODRING_AUDIO_CLIPS.length);
    if (clipIdx === state.lastAudioClip) {
      clipIdx = (clipIdx + 1) % BLOODRING_AUDIO_CLIPS.length;
    }
    Audio.LoadMissionAudio(1, BLOODRING_AUDIO_CLIPS[clipIdx] as any);
    state.lastAudioClip = clipIdx;
    state.audioFlag = 1;
  } else if (state.audioFlag === 1 && Audio.HasMissionAudioLoaded(1)) {
    state.audioFlag = 2;
  } else if (state.audioFlag === 2) {
    Audio.PlayMissionAudio(1);
    state.audioFlag = 3;
  } else if (state.audioFlag === 3 && Audio.HasMissionAudioFinished(1)) {
    state.audioFlag = 0;
    state.soundPlaying = false;
  }
}

async function waitIntroSegment(durationMs: number): Promise<boolean> {
  let buttonReleased = !Pad.IsButtonPressed(PadId.Pad1, Button.Cross);

  TIMERA = 0;
  while (TIMERA < durationMs) {
    await asyncWait(0);
    if (Pad.IsButtonPressed(PadId.Pad1, Button.Cross)) {
      if (buttonReleased) {
        return true;
      }
    } else {
      buttonReleased = true;
    }
  }
  return false;
}

async function playIntroAndCountdown(state: BloodringState): Promise<void> {
  let skipped = false;
  const countdownKeys: readonly string[] = ["RACE2", "RACE3", "RACE4", "RACE5"];
  const countdownSounds: readonly ScriptSound[] = [
    ScriptSound.SoundRaceStart3,
    ScriptSound.SoundRaceStart2,
    ScriptSound.SoundRaceStart1,
    ScriptSound.SoundRaceStartGo,
  ];
  let i = 0;

  Hud.SwitchWidescreen(true);
  Camera.SetFixedPosition(-1266.5, 1042.8, 278.3, 0.0, 0.0, 0.0);
  Camera.PointAtPoint(-1339.9, 1009.8, 252.0, SwitchType.JumpCut);
  Camera.SetFadingColor(0, 0, 0);
  await asyncWait(500);
  Camera.DoFade(1500, 1);
  while (Camera.GetFadingStatus()) {
    await asyncWait(0);
  }
  if ($.player1.isPlaying()) {
    Game.SetEveryoneIgnorePlayer($.player1, false);
  }

  Text.PrintNow("BLOD_01", 5000, 1);
  skipped = await waitIntroSegment(5000);

  if (!skipped) {
    Camera.SetFixedPosition(-1468.7, 948.8, 262.9, 0.0, 0.0, 0.0);
    Camera.PointAtPoint(-1459.5, 942.2, 261.6, SwitchType.JumpCut);
    Text.PrintNow("BLOD_02", 5000, 1);
    skipped = await waitIntroSegment(5000);
  }

  if (!skipped) {
    Camera.SetFixedPosition(-1262.7, 997.2, 266.8, 0.0, 0.0, 0.0);
    Camera.PointAtPoint(-1277.6, 996.0, 263.6, SwitchType.JumpCut);
    Text.PrintNow("BLOD_03", 5000, 1);
    await waitIntroSegment(5000);
  }

  Camera.SetBehindPlayer();
  Camera.RestoreJumpcut();
  Hud.SwitchWidescreen(false);
  Text.ClearPrints();

  for (i = 0; i < countdownKeys.length; i++) {
    Text.PrintBig(countdownKeys[i], 1000, 4);
    Sound.AddOneOffSound(0.0, 0.0, 0.0, countdownSounds[i]);
    if (i < 3) {
      await asyncWait(1000);
    }
  }

  $.player1.setControl(true);
  for (i = 0; i < state.cars.length; i++) {
    if (!Car.IsDead(state.cars[i].car)) {
      state.cars[i].car.setCruiseSpeed(100.0);
      state.cars[i].car.setTempAction(TempAction.GoForward, 5000);
      if (!Car.IsDead(state.cars[(i + 1) % state.cars.length].car)) {
        state.cars[i].car.setRamCar(state.cars[(i + 1) % state.cars.length].car);
      }
    }
  }
}

function updateBloodringAi(state: BloodringState): void {
  const playerPos = $.player1.getCoordinates();
  let i = 0;
  let slot: BloodringCarSlot = state.cars[0];
  let carPos: Vec3 = { x: 0, y: 0, z: 0 };
  let heading = 0.0;
  let respawn: Transform = GARAGE_RESPAWNS[0];
  let dx = 0.0;
  let dy = 0.0;
  let nextSlot: BloodringCarSlot = state.cars[0];

  state.playerQuadrant = getQuadrant(playerPos.x, playerPos.y);

  for (i = 0; i < state.cars.length; i++) {
    slot = state.cars[i];

    if (Car.IsDead(slot.car)) {
      $.mm_cars_killed++;
      state.soundPlaying = true;
      if (state.playerQuadrant === slot.quadrant) {
        $.player1.addScore(100);
        Text.PrintWithNumberBig("BONUS", 100, 2000, 4);
      }
      if (!Char.IsDead(slot.driver)) {
        slot.driver.delete();
      }
      slot.car.markAsNoLongerNeeded();
      respawn = pickGarageRespawn();
      state.cars[i] = spawnBloodringCar(i, respawn);
      state.cars[i].car.setCruiseSpeed(100.0);
      if (!Car.IsDead(state.cars[(i + 1) % state.cars.length].car)) {
        state.cars[i].car.setRamCar(state.cars[(i + 1) % state.cars.length].car);
      }
      continue;
    }

    if (slot.car.isUpsidedown() && slot.car.isStopped()) {
      carPos = slot.car.getCoordinates();
      dx = carPos.x - playerPos.x;
      dy = carPos.y - playerPos.y;
      if (dx * dx + dy * dy > 49.0) {
        heading = slot.car.getHeading();
        slot.car.setCoordinates(carPos.x, carPos.y, carPos.z);
        slot.car.setHeading(heading);
      }
    }

    if (StuckCarCheck.IsCarStuck(slot.car)) {
      slot.car.setTempAction(TempAction.Reverse, 3000);
    }

    if (state.lettingCarsDoStuff) {
      if (i === 2 || i === 9) {
        slot.car.gotoCoordinatesAccurate(state.checkpointPos.x, state.checkpointPos.y, -100.0);
      } else if (i === 1 || i === 5) {
        slot.car.setMission(CarMission.RamPlayerFaraway);
      } else if (slot.quadrant === state.playerQuadrant) {
        slot.car.setMission(CarMission.RamPlayerFaraway);
      } else {
        nextSlot = state.cars[(i + 1) % state.cars.length];
        if (!Car.IsDead(nextSlot.car)) {
          slot.car.setRamCar(nextSlot.car);
        }
      }
    }
  }
}

async function passBloodring(state: BloodringState): Promise<void> {
  let i = 0;

  Audio.LoadMissionAudio(1, "airhrnl" as any);
  while (!Audio.HasMissionAudioLoaded(1)) {
    await asyncWait(0);
  }
  Audio.LoadMissionAudio(2, "airhrnr" as any);
  while (!Audio.HasMissionAudioLoaded(2)) {
    await asyncWait(0);
  }

  Audio.PlayMissionAudio(1);
  Audio.PlayMissionAudio(2);
  while (!Audio.HasMissionAudioFinished(2)) {
    await asyncWait(0);
  }

  $.player1.setControl(false);
  Hud.SwitchWidescreen(true);
  Audio.PlayMissionPassedTune(1);

  for (i = 0; i < state.cars.length; i++) {
    if (!Car.IsDead(state.cars[i].car)) {
      state.cars[i].car.freezePosition(true);
    }
  }

  Text.PrintBig("BLOD_10", 6000, 5);
  Text.PrintWithNumberBig("BLOD_09", 1000, 6000, 6);
  $.player1.addScore(1000);

  $.mm_longest_time = Math.floor($.time_to_beat / 1000);
  $.mm_attempt++;
  $.mm_best_time++;
  Stat.SetLongestTimeInBloodRing($.mm_longest_time);
  Text.UseCommands(true);
}

async function runBloodring(state: BloodringState): Promise<void> {
  let i = 0;
  let health = 0;
  let playerPos: Vec3 = { x: 0, y: 0, z: 0 };
  let heading = 0.0;

  Text.ClearThisPrint("M_FAIL");
  ONMISSION = 1;
  if ($.mm_mission_passed_once === 0) {
    Stat.RegisterMissionGiven();
  }

  Clock.SetTimeOfDay(10, 0);
  Weather.ForceNow(WeatherType.ExtraSunny);
  Game.SetIsInStadium(true);
  $.player1.setFreeHealthCare(true);
  await asyncWait(0);
  Text.LoadMissionText("MM");

  $.mm_cars_killed = 0;
  if ($.mm_attempt === 0) {
    $.mm_best_time = 1;
    $.mm_longest_time = 60;
    $.time_to_beat = 60000;
  }
  $.mm_countdown = 30000;
  $.mm_car_health_divided = 0;

  await loadModels(bloodrb, bloodra, WMYCR);
  Restart.OverrideNext(-1102.4, 1331.2, 19.0, 271.2);

  $.player1.setControl(false);
  Game.SetEveryoneIgnorePlayer($.player1, true);
  $.player1.clearWantedLevel();
  Streaming.SetAreaVisible(Interior.Blood);
  World.SwitchRubbish(false);
  World.SetCarDensityMultiplier(0.0);
  World.SetPedDensityMultiplier(0.0);
  $.player1.shutUp(true);
  Streaming.LoadScene(-1379.3, 1000.0, 251.5);

  if ($.player1.isInAnyCar()) {
    $.player1.warpFromCarToCoord(PLAYER_SPAWN.x, PLAYER_SPAWN.y, PLAYER_SPAWN.z);
  } else {
    $.player1.setCoordinates(PLAYER_SPAWN.x, PLAYER_SPAWN.y, PLAYER_SPAWN.z);
  }

  state.playerCar = Car.Create(bloodra, PLAYER_SPAWN.x, PLAYER_SPAWN.y, PLAYER_SPAWN.z);
  state.playerCar.lockDoors(CarLock.LockedPlayerInside);
  $.player1.warpIntoCar(state.playerCar);
  state.playerCar.setStrong(true);
  state.playerCar.setHeading(PLAYER_SPAWN.heading);
  $.player1.setHeading(80.0);
  World.SetExtraColors(10, false);
  state.playerCar.setUpsidedownNotDamaged(true);
  state.playerCar.setHealth(1249);

  for (i = 0; i < BLOODRING_CAR_SPAWNS.length; i++) {
    state.cars.push(spawnBloodringCar(i, BLOODRING_CAR_SPAWNS[i]));
  }

  await playIntroAndCountdown(state);

  Hud.DisplayTimer($.$id.mm_countdown, TimerDirection.Down);
  Hud.DisplayNthCounterWithString($.mm_car_health_divided, CounterDisplay.Bar, 1, "BLOD_04");
  findArenaCheckpoint(state);

  TIMERA = 0;
  TIMERB = 0;

  while ($.mm_countdown > 0) {
    await asyncWait(0);

    if ($.mm_attempt === 0) {
      Text.PrintWithNumber("BLOD_05", $.mm_best_time, $.time_to_beat, 1);
    } else {
      Text.PrintWithNumber("BLOD_06", $.mm_best_time, $.time_to_beat, 1);
    }

    if ($.mm_countdown > $.time_to_beat) {
      await passBloodring(state);
      return;
    }

    updateCrowdAudio(state);
    Fx.DrawCorona(
      state.checkpointPos.x,
      state.checkpointPos.y,
      state.checkpointPos.z,
      5.0,
      CoronaType.Circle,
      FlareType.None,
      150,
      150,
      0
    );

    if ($.player1.locateAnyMeans3D(state.checkpointPos.x, state.checkpointPos.y, state.checkpointPos.z, 7.0, 7.0, 7.0, false)) {
      if (state.playerCar && !Car.IsDead(state.playerCar)) {
        health = state.playerCar.getHealth();
        state.playerCar.setHealth(health < 1234 ? health + 15 : 1249);
      }
      $.mm_countdown += 15000;
      Sound.AddOneOffSound(0.0, 0.0, 0.0, ScriptSound.SoundPartMissionComplete);
      findArenaCheckpoint(state);
    }

    if (!Car.IsDead(state.cars[2].car) && state.cars[2].car.locate3D(state.checkpointPos.x, state.checkpointPos.y, state.checkpointPos.z, 7.0, 7.0, 7.0, false)) {
      findArenaCheckpoint(state);
    }
    if (!Car.IsDead(state.cars[9].car) && state.cars[9].car.locate3D(state.checkpointPos.x, state.checkpointPos.y, state.checkpointPos.z, 7.0, 7.0, 7.0, false)) {
      findArenaCheckpoint(state);
    }

    if ($.mm_cars_killed < 0) {
      $.mm_cars_killed = 0;
    }

    if (!state.playerCar || Car.IsDead(state.playerCar)) {
      return FAIL("mission_failed");
    }

    health = Math.max(0, state.playerCar.getHealth() - 249);
    $.mm_car_health_divided = Math.max(0, Math.floor(health / 10));

    if (state.playerCar.isUpsidedown() && state.playerCar.isStopped()) {
      playerPos = state.playerCar.getCoordinates();
      heading = state.playerCar.getHeading();
      state.playerCar.setCoordinates(playerPos.x, playerPos.y, playerPos.z);
      state.playerCar.setHeading(heading);
    }

    if (TIMERB > 5000 && !state.lettingCarsDoStuff) {
      if (!Car.IsDead(state.cars[2].car)) {
        state.cars[2].car.gotoCoordinatesAccurate(state.checkpointPos.x, state.checkpointPos.y, -100.0);
      }
      if (!Car.IsDead(state.cars[9].car)) {
        state.cars[9].car.gotoCoordinatesAccurate(state.checkpointPos.x, state.checkpointPos.y, -100.0);
      }
      state.lettingCarsDoStuff = true;
    }

    updateBloodringAi(state);
  }

  $.player1.setControl(false);
  Camera.SetFadingColor(0, 0, 0);
  Camera.DoFade(1000, 0);
  while (Camera.GetFadingStatus()) {
    await asyncWait(0);
  }
  Text.PrintNow("TAXI2", 5000, 1);
  return FAIL("mission_failed");
}

async function cleanupBloodring(state: BloodringState): Promise<void> {
  let i = 0;

  ONMISSION = 0;
  Text.UseCommands(false);
  World.ClearExtraColors(false);
  state.checkpointBlip = removeBlipSafe(state.checkpointBlip);

  for (i = 0; i < state.cars.length; i++) {
    if (!Char.IsDead(state.cars[i].driver)) {
      state.cars[i].driver.delete();
    }
    if (!Car.IsDead(state.cars[i].car)) {
      state.cars[i].car.delete();
    }
  }
  state.cars = [];

  if (state.playerCar && !Car.IsDead(state.playerCar)) {
    state.playerCar.delete();
  }
  state.playerCar = null;

  Streaming.LoadScene(STADIUM_EXIT.x, STADIUM_EXIT.y, STADIUM_EXIT.z);
  $.player1.setControl(true);
  Weather.Release();
  Stat.AddBloodRingKills($.mm_cars_killed);
  Hud.ClearCounter($.$id.mm_cars_killed);
  Hud.ClearTimer($.$id.mm_countdown);
  Hud.ClearCounter($.$id.mm_car_health_divided);
  Text.ClearThisPrint("BLOD_05");
  Text.ClearThisPrint("BLOD_06");
  releaseModels(bloodrb, bloodra, WMYCR);

  $.flag_mm_trigger = 1;
  $.timer_mobile_start = Clock.GetGameTimer();
  $.player1.shutUp(false);
  Game.SetIsInStadium(false);

  if ($.player1.isPlaying()) {
    Streaming.SetAreaVisible(Interior.MainMap);
    Streaming.LoadScene(STADIUM_EXIT.x, STADIUM_EXIT.y, STADIUM_EXIT.z);
    if ($.player1.isInAnyCar()) {
      $.player1.warpFromCarToCoord(STADIUM_EXIT.x, STADIUM_EXIT.y, STADIUM_EXIT.z);
    } else {
      $.player1.setCoordinates(STADIUM_EXIT.x, STADIUM_EXIT.y, STADIUM_EXIT.z);
    }
    $.player1.setHeading(STADIUM_EXIT.heading);
    Camera.RestoreJumpcut();
    Camera.SetInFrontOfPlayer();
    Camera.SetFadingColor(0, 0, 0);
    Camera.DoFade(1500, 1);
    $.player1.setControl(true);
  }

  Mission.Finish();
}

export default async function () {
  const state: BloodringState = {
    playerCar: null,
    cars: [],
    checkpointPos: { x: 0, y: 0, z: 0 },
    checkpointBlip: null,
    audioFlag: 0,
    lastAudioClip: -1,
    soundPlaying: false,
    lettingCarsDoStuff: false,
    playerQuadrant: 0,
  };

  try {
    await runBloodring(state);
  } catch (e) {
    if ((e as any)?.message !== "mission_failed") {
      log("[!] Mission runtime error in side/mm.ts: " + (e instanceof Error ? e.message + "\n" + (e.stack || "") : e));
    }
    Text.PrintBig("M_FAIL", 5000, 1);
  } finally {
    await cleanupBloodring(state);
  }
}
